import { evaluateLater } from '../evaluator'
import { addScopeToNode } from '../scope'
import { directive } from '../directives'
import { initTree, destroyTree } from '../lifecycle'
import { mutateDom } from '../mutation'
import { warn } from "../utils/warn"
import { skipDuringClone } from '../clone'

directive('if-else', (el, { expression }, { effect, cleanup }) => {
    if (el.tagName.toLowerCase() !== 'template') warn('x-if-else can only be used on a <template> tag', el)

    let evaluate = evaluateLater(el, expression)

    let show = (condition) => {
        if (el._x_currentIfEl) return el._x_currentIfEl
        if (el._x_currentElseEl) return el._x_currentElseEl

        let cloneIfElse = el.content.cloneNode(true)
        let cloneIf = cloneIfElse.firstElementChild
        let cloneElse = cloneIfElse.firstElementChild.nextElementSibling

        if (condition) {
            addScopeToNode(cloneIf, {}, el)

            mutateDom(() => {
                el.after(cloneIf)

                // These nodes will be "inited" as morph walks the tree...
                skipDuringClone(() => initTree(cloneIf))()
            })
            el._x_currentIfEl = cloneIf

            el._x_undoIf = () => {
                mutateDom(() => {
                    destroyTree(cloneIf)
                    cloneIf.remove()
                })
                delete el._x_currentIfEl
            }
        } else {
            addScopeToNode(cloneElse, {}, el)

            mutateDom(() => {
                el.after(cloneElse)

                // These nodes will be "inited" as morph walks the tree...
                skipDuringClone(() => initTree(cloneElse))()
            })
            el._x_currentElseEl = cloneElse

            el._x_undoIf = () => {
                mutateDom(() => {
                    destroyTree(cloneElse)
                    cloneElse.remove()
                })
                delete el._x_currentElseEl
            }
        }

        return condition ? cloneIf : cloneElse
    }

    let hide = () => {
        if (! el._x_undoIf) return

        el._x_undoIf()

        delete el._x_undoIf
    }

    effect(() => evaluate(value => {
        if (value) {
            if (el._x_currentElseEl) {
                hide()
            }
            show(value)
        } else {
            if (el._x_currentIfEl) {
                hide()
            }
            show(value)
        }
    }))

    cleanup(() => el._x_undoIf && el._x_undoIf())
})
