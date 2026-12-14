<script setup lang="ts">
import {STOCK_KIND_LABEL, STOCK_UNITS} from '@/constants/stockCatalog'
import {formatMoney} from '~/utils/format'
import {isLowStock, matchStockQuery, type StockItem} from '@/utils/stock'

const ops = useOpsStore()
const toast = useToastStore()
const store = useWorkspaceStore()

const query = ref('')
const kind = ref<'all' | StockItem['kind']>('all')
const onlyLow = ref(false)
const jobId = ref('')
const needW = ref(65)
const needH = ref(45)

const draftTitle = ref('')
const draftSku = ref('')
const draftKind = ref<StockItem['kind']>('other')
const draftColor = ref('')
const draftUnit = ref<string>('шт')
const draftBuy = ref(0)
const draftSell = ref(0)
const draftMin = ref(1)
const draftSupplier = ref('')
const draftQty = ref(1)

const remnantMatches = computed(() => {
    return ops.suggestRemnant(needW.value, needH.value).map((lot) => {
        const item = ops.state.items.find((row) => row.id === lot.itemId)
        return {
            lot,
            title: item?.title || 'Материал',
            size: lot.remnantW && lot.remnantH ? `${lot.remnantW}×${lot.remnantH} см` : 'рулон / целая партия',
        }
    })
})

const filtered = computed(() => {
    return ops.state.items
        .filter((item) => kind.value === 'all' || item.kind === kind.value)
        .filter((item) => matchStockQuery(item, query.value))
        .filter((item) => !onlyLow.value || isLowStock(item, ops.available(item.id)))
        .slice()
        .sort((a, b) => a.title.localeCompare(b.title, 'ru'))
})

const catalogHits = computed(() => {
    const q = draftTitle.value.trim().toLowerCase()
    if (q.length < 2) return []
    return ops.state.items
        .filter((item) => item.title.toLowerCase().includes(q) || item.sku.toLowerCase().includes(q))
        .slice(0, 8)
})

const canCreateCustom = computed(() => {
    const title = draftTitle.value.trim()
    if (!title) return false
    return !ops.state.items.some((item) => item.title.toLowerCase() === title.toLowerCase())
})

function reserve(itemId: string) {
    const result = ops.moveStock({itemId, kind: 'reserve', qty: 1, jobId: jobId.value || undefined})
    toast.push(result.ok ? 'Резерв' : result.error === 'not_enough' ? 'Нет остатка' : 'Нельзя', result.ok ? 'good' : 'warn')
}

function writeoff(itemId: string) {
    if (!jobId.value) {
        toast.push('Сначала выберите заказ', 'warn')
        return
    }
    const result = ops.moveStock({itemId, kind: 'writeoff', qty: 1, jobId: jobId.value})
    toast.push(result.ok ? 'Списано' : 'Повторное списание того же материала по заказу запрещено', result.ok ? 'good' : 'warn')
}

function release(itemId: string) {
    ops.moveStock({itemId, kind: 'release', qty: 1, jobId: jobId.value || undefined})
    toast.push('Резерв снят')
}

function pickExisting(item: StockItem) {
    draftTitle.value = item.title
    draftSku.value = item.sku
    draftKind.value = item.kind
    draftColor.value = item.color
    draftUnit.value = item.unit
    draftBuy.value = item.buy
    draftSell.value = item.sell
    draftMin.value = item.minQty
    draftSupplier.value = item.supplier
}

function createCustom() {
    if (!canCreateCustom.value) {
        toast.push('Такой материал уже есть — выберите из списка', 'warn')
        return
    }
    const row = ops.addItem({
        title: draftTitle.value,
        sku: draftSku.value || `CUSTOM-${Date.now().toString(36).toUpperCase()}`,
        kind: draftKind.value,
        color: draftColor.value,
        unit: draftUnit.value,
        buy: Math.max(0, Math.round(draftBuy.value)),
        sell: Math.max(0, Math.round(draftSell.value)),
        minQty: Math.max(0, Math.round(draftMin.value)),
        supplier: draftSupplier.value,
    })
    if (draftQty.value > 0) {
        ops.addLot({itemId: row.id, batch: 'NEW', qty: Math.round(draftQty.value)})
    }
    toast.push('Материал добавлен', 'good')
    draftTitle.value = ''
    draftSku.value = ''
    draftColor.value = ''
    draftQty.value = 1
}
</script>

<template>
    <div class="page-stock">
        <div class="page-stock__head">
            <div>
                <h1 class="page-stock__title">Склад</h1>
                <p class="page-stock__hint">
                    Материалы, остатки и резерв под заказ. Справа можно добавить то, чего нет в списке.
                </p>
            </div>
            <div class="page-stock__filters">
                <label class="page-stock__search">
                    <input
                        v-model="query"
                        class="ui-field__control"
                        type="search"
                        placeholder="Поиск: название, артикул, цвет, поставщик"
                    >
                </label>
                <button
                    type="button"
                    class="page-stock__chip"
                    :aria-pressed="kind === 'all'"
                    @click="kind = 'all'"
                >
                    Все
                </button>
                <button
                    v-for="(label, key) in STOCK_KIND_LABEL"
                    :key="key"
                    type="button"
                    class="page-stock__chip"
                    :aria-pressed="kind === key"
                    @click="kind = key"
                >
                    {{ label }}
                </button>
                <button
                    type="button"
                    class="page-stock__chip"
                    :aria-pressed="onlyLow"
                    @click="onlyLow = !onlyLow"
                >
                    Мало на складе
                </button>
                <select
                    v-model="jobId"
                    class="ui-field__control"
                >
                    <option value="">
                        Заказ для резерва
                    </option>
                    <option
                        v-for="job in store.jobs"
                        :key="job.id"
                        :value="job.id"
                    >
                        {{ job.title }}
                    </option>
                </select>
            </div>
        </div>

        <div class="page-stock__layout">
            <ul class="page-stock__list">
                <li
                    v-for="item in filtered"
                    :key="item.id"
                    class="page-stock__row"
                    :data-low="isLowStock(item, ops.available(item.id))"
                >
                    <div>
                        <p class="page-stock__name">{{ item.title }}</p>
                        <p class="page-stock__meta">
                            {{ item.sku }} · {{ STOCK_KIND_LABEL[item.kind] }}
                            <template v-if="item.color"> · {{ item.color }}</template>
                            · {{ item.supplier || 'без поставщика' }}
                        </p>
                    </div>
                    <div class="page-stock__qty">
                        <div>Доступно: <strong>{{ ops.available(item.id) }} {{ item.unit }}</strong></div>
                        <div>Закуп {{ formatMoney(item.buy) }} · мин. {{ item.minQty }}</div>
                    </div>
                    <div class="page-stock__actions">
                        <UiButton
                            variant="ghost"
                            @click="reserve(item.id)"
                        >
                            Резерв
                        </UiButton>
                        <UiButton
                            variant="ghost"
                            @click="writeoff(item.id)"
                        >
                            Списать
                        </UiButton>
                        <UiButton
                            variant="ghost"
                            @click="release(item.id)"
                        >
                            Снять резерв
                        </UiButton>
                    </div>
                </li>
                <li
                    v-if="!filtered.length"
                    class="page-stock__empty"
                >
                    Ничего не найдено. Справа можно добавить свой материал.
                </li>
            </ul>

            <aside class="page-stock__side">
                <h2 class="page-stock__side-title">Подобрать / добавить</h2>
                <p class="page-stock__hint">
                    Начните вводить название — если есть в каталоге, выберите. Если нет — сохраните своё.
                </p>
                <form
                    class="page-stock__form"
                    @submit.prevent="createCustom"
                >
                    <input
                        v-model="draftTitle"
                        class="ui-field__control"
                        placeholder="Название материала"
                        required
                    >
                    <ul
                        v-if="catalogHits.length"
                        class="page-stock__suggest"
                    >
                        <li
                            v-for="item in catalogHits"
                            :key="item.id"
                        >
                            <button
                                type="button"
                                class="page-stock__suggest-item"
                                @click="pickExisting(item)"
                            >
                                {{ item.title }} · {{ item.sku }}
                            </button>
                        </li>
                    </ul>
                    <input
                        v-model="draftSku"
                        class="ui-field__control"
                        placeholder="Артикул (необязательно)"
                    >
                    <select
                        v-model="draftKind"
                        class="ui-field__control"
                    >
                        <option
                            v-for="(label, key) in STOCK_KIND_LABEL"
                            :key="key"
                            :value="key"
                        >
                            {{ label }}
                        </option>
                    </select>
                    <input
                        v-model="draftColor"
                        class="ui-field__control"
                        placeholder="Цвет"
                    >
                    <select
                        v-model="draftUnit"
                        class="ui-field__control"
                    >
                        <option
                            v-for="unit in STOCK_UNITS"
                            :key="unit"
                            :value="unit"
                        >
                            {{ unit }}
                        </option>
                    </select>
                    <input
                        v-model="draftSupplier"
                        class="ui-field__control"
                        placeholder="Поставщик"
                    >
                    <label>
                        Закуп, ₽
                        <input
                            v-model.number="draftBuy"
                            class="ui-field__control"
                            type="number"
                            min="0"
                        >
                    </label>
                    <label>
                        Продажа, ₽
                        <input
                            v-model.number="draftSell"
                            class="ui-field__control"
                            type="number"
                            min="0"
                        >
                    </label>
                    <label>
                        Мин. остаток
                        <input
                            v-model.number="draftMin"
                            class="ui-field__control"
                            type="number"
                            min="0"
                        >
                    </label>
                    <label>
                        Первая партия, кол-во
                        <input
                            v-model.number="draftQty"
                            class="ui-field__control"
                            type="number"
                            min="0"
                        >
                    </label>
                    <UiButton
                        type="submit"
                        :disabled="!canCreateCustom"
                    >
                        {{ canCreateCustom ? 'Добавить свой материал' : 'Уточните название или выберите из списка' }}
                    </UiButton>
                </form>

                <h2 class="page-stock__side-title">Кусок ткани под размер</h2>
                <p class="page-stock__hint">
                    Если нужен остаток кожи/ткани под выкройку — укажите ширину и высоту в см. Покажу партии, куда кусок может поместиться. Перед кроем всё равно гляньте сами.
                </p>
                <div class="page-stock__form">
                    <label>
                        Ширина, см
                        <input
                            v-model.number="needW"
                            class="ui-field__control"
                            type="number"
                            min="1"
                        >
                    </label>
                    <label>
                        Высота, см
                        <input
                            v-model.number="needH"
                            class="ui-field__control"
                            type="number"
                            min="1"
                        >
                    </label>
                    <ul
                        v-if="remnantMatches.length"
                        class="page-stock__suggest"
                    >
                        <li
                            v-for="row in remnantMatches"
                            :key="row.lot.id"
                            class="page-stock__suggest-item"
                        >
                            {{ row.title }} — кусок {{ row.size }}, партия {{ row.lot.batch }}
                        </li>
                    </ul>
                    <p
                        v-else
                        class="page-stock__empty"
                    >
                        Под {{ needW }}×{{ needH }} см пока ничего не нашлось.
                    </p>
                </div>
            </aside>
        </div>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/stock' as *;
@use '@/assets/styles/components/ui-field' as *;
</style>
