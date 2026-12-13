import type {Ref} from 'vue'

export function syncImageReady(el: HTMLImageElement | null | undefined, ready: Ref<boolean>) {
    if (el?.complete && el.naturalWidth > 0) {
        ready.value = true
    }
}