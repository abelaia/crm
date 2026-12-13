<script setup lang="ts">
import {CATALOG_LINKS, LINK_KINDS, type LinkKind} from '@/constants/links'
import {MAX_CUSTOM_LINKS} from '@/stores/settings'

const props = defineProps<{kind?: LinkKind | 'all'; compact?: boolean}>()
const settings = useSettingsStore()
const toast = useToastStore()
const ui = useUiStore()
const managing = ref<LinkKind | null>(null)
const adding = ref<LinkKind | null>(null)
const title = ref('')
const url = ref('')
const error = ref('')
const groups = computed(() => LINK_KINDS
    .filter(group => !props.kind || props.kind === 'all' || props.kind === group.value)
    .map(group => ({
        ...group,
        items: settings.visibleLinks.filter(item => item.kind === group.value),
        hidden: CATALOG_LINKS.filter(item => item.kind === group.value && settings.hiddenLinkIds.includes(item.id)),
    })))

function open(kind: LinkKind) {
    title.value = url.value = error.value = ''
    adding.value = kind
}

function save() {
    if (!adding.value) return
    if (settings.customLinks.length >= MAX_CUSTOM_LINKS) {
        error.value = 'Добавлено максимум ссылок (' + MAX_CUSTOM_LINKS + '). Сначала удалите ненужную.'
        return
    }
    const address = url.value.trim()
    const fullUrl = /^[a-z][\w+.-]*:/i.test(address) ? address : 'https://' + address
    if (!address || fullUrl.length > 300 || !settings.addCustomLink({title: title.value, url: fullUrl, kind: adding.value})) {
        error.value = 'Проверьте название и адрес сайта. Допустимы ссылки http и https.'
        return
    }
    adding.value = null
    toast.push('Ссылка добавлена')
}

async function remove(id: string, name: string) {
    if (await ui.askConfirm({title: 'Удалить ссылку?', message: name, confirmLabel: 'Удалить', danger: true})) {
        settings.removeCustomLink(id)
    }
}
</script>

<template>
    <div class="resource-links" :class="{'resource-links_compact': compact}">
        <div v-for="group in groups" :key="group.value" :class="'resource-links__group ' + group.value">
            <div class="resource-links__kind">
                <span>{{ group.label }}</span>
                <button type="button" :aria-pressed="managing === group.value"
                    @click="managing = managing === group.value ? null : group.value">
                    {{ managing === group.value ? 'Готово' : 'Изменить' }}
                </button>
            </div>
            <ul class="resource-links__list">
                <li v-for="item in group.items" :key="item.id">
                    <a class="resource-links__item" :href="item.url" target="_blank" rel="noopener noreferrer">
                        <span class="resource-links__title">{{ item.title }}</span>
                        <span class="resource-links__hint">{{ item.hint }}</span>
                    </a>
                    <template v-if="managing === group.value">
                        <button v-if="item.source === 'catalog'" type="button" @click="settings.hideCatalogLink(item.id)">Скрыть</button>
                        <button v-else type="button" @click="remove(item.id, item.title)">Удалить</button>
                    </template>
                </li>
                <template v-if="managing === group.value">
                    <li v-for="item in group.hidden" :key="item.id" class="resource-links__hidden">
                        {{ item.title }} <button type="button" @click="settings.showCatalogLink(item.id)">Вернуть</button>
                    </li>
                </template>
                <li>
                    <button class="resource-links__add" type="button" @click="open(group.value)">
                        <Glyph name="plus" /> Добавить ссылку
                    </button>
                </li>
            </ul>
        </div>
        <UiModal v-if="adding" title="Добавить ссылку" @close="adding = null">
            <form @submit.prevent="save">
                <UiField label="Название">
                    <input v-model="title" class="ui-field__control" required maxlength="60" placeholder="Магазин кожи">
                </UiField>
                <UiField label="Адрес сайта" :error="error">
                    <input v-model="url" class="ui-field__control" inputmode="url" required maxlength="300" placeholder="example.ru">
                </UiField>
                <UiField v-if="groups.length > 1" label="Раздел">
                    <select v-model="adding" class="ui-field__control">
                        <option v-for="group in groups" :key="group.value" :value="group.value">{{ group.label }}</option>
                    </select>
                </UiField>
                <div class="ui-modal__actions">
                    <UiButton variant="ghost" @click="adding = null">Отмена</UiButton>
                    <UiButton type="submit">Добавить</UiButton>
                </div>
            </form>
        </UiModal>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/components/resource-links';
</style>
