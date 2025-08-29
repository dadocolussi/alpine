import { evaluateLater } from '../evaluator'
import { addScopeToNode } from '../scope'
import { directive } from '../directives'
import { initTree, destroyTree } from '../lifecycle'
import { mutateDom } from '../mutation'
import { warn } from "../utils/warn"
import { skipDuringClone } from '../clone'

directive('include', (el, { expression }, { effect, cleanup }) => {
    if (el.tagName.toLowerCase() !== 'template') warn('x-include can only be used on a <template> tag', el)

    let evaluate = evaluateLater(el, expression)

    let show = (inc) => {
        if (el._x_currentIncEl) return el._x_currentIncEl

        let cloneInc = inc.content.cloneNode(true)
        let clone1 = cloneInc.firstElementChild
        let clone2 = cloneInc.firstElementChild.nextElementSibling

        addScopeToNode(clone1, {}, el)
        if (clone2) {
            addScopeToNode(clone2, {}, el)
        }

        mutateDom(() => {
            // Placing clone before el retains order under x-for>x-if.
            el.before(clone1)
            if (clone2) {
                el.before(clone2)
            }

            // These nodes will be "inited" as morph walks the tree...
            skipDuringClone(() => {
                initTree(clone1)
                if (clone2) {
                    initTree(clone2)
                }
            })()
        })

        el._x_currentIncEl = clone1
        el._x_currentIncEl2 = clone2

        el._x_undoIf = () => {
            mutateDom(() => {
                destroyTree(clone1)
                clone1.remove()
                if (clone2) {
                    destroyTree(clone2)
                    clone2.remove()
                }
            })

            delete el._x_currentIncEl
            if (el._x_currentIncEl2) {
                delete el._x_currentIncEl2
            }
        }

        return clone1
    }

    effect(() => evaluate(value => show(value)))

    cleanup(() => el._x_undoIf && el._x_undoIf())
})
