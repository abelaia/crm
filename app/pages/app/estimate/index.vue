<script setup lang="ts">
import {ESTIMATE_LINE_KINDS} from '@/constants/estimate'
import type {EstimateLine} from '@/composables/useEstimateDraft'
import {snapshotEstimate} from '@/utils/estimateMath'
import {formatMoney} from '~/utils/format'
import {createId, todayIso} from '@/utils/id'
import {atelierDefaults} from '@/utils/estimateVariants'

const ui = useUiStore()
const toast = useToastStore()
const draft = useEstimateDraft()

const lines = computed({
    get: () => draft.value.lines,
    set: (value: EstimateLine[]) => {
        draft.value = {...draft.value, lines: value}
    },
})
const discount = computed({
    get: () => draft.value.discount,
    set: (value: number) => {
        draft.value = {...draft.value, discount: value}
    },
})
const title = computed({
    get: () => draft.value.title,
    set: (value: string) => {
        draft.value = {...draft.value, title: value}
    },
})

const subtotal = computed(() =>
    lines.value.reduce((sum, line) => sum + (Number(line.qty) || 0) * (Number(line.price) || 0), 0),
)
const discountAmount = computed(() => subtotal.value * (Math.min(100, Math.max(0, discount.value)) / 100))
const total = computed(() => Math.max(0, subtotal.value - discountAmount.value))

function addLine() {
    lines.value = [
        ...lines.value,
        {id: createId('e'), kind: 'work', title: '', qty: 1, price: 0},
    ]
}

function removeLine(id: string) {
    if (lines.value.length === 1) return
    lines.value = lines.value.filter(line => line.id !== id)
}

function resetDraft() {
    draft.value = {
        title: 'Смета работ',
        discount: 0,
        lines: [
            {id: createId('e'), kind: 'work', title: 'Работа мастера', qty: 1, price: 15000},
            {id: createId('e'), kind: 'material', title: 'Материал', qty: 1, price: 8000},
        ],
    }
    toast.push('Смета очищена', 'neutral')
}

function createOrder() {
    const snapshot = snapshotEstimate({
        title: title.value,
        discountPercent: discount.value,
        lines: lines.value,
        createdAt: todayIso(),
    })
    const materials = snapshot.lines
        .map(line => `${line.title} × ${line.qty} ${line.unit}`)
        .join('; ')

    ui.openJob(null, {
        title: snapshot.title || 'Заказ по смете',
        amount: snapshot.total,
        materials,
        status: 'new',
        estimate: snapshot,
    })
    toast.push('Проверьте клиента и сохраните заказ — смета закрепится в карточке')
}

function printEstimate() {
    window.print()
}
</script>

<template>
    <div class="page-estimate">
        <div class="page-estimate__toolbar">
            <label class="ui-field page-estimate__discount" style="margin: 0">
                <span class="ui-field__label">Название сметы</span>
                <input v-model="title" class="ui-field__control" type="text" maxlength="120">
            </label>
            <div class="page-estimate__toolbar-actions">
                <UiButton variant="ghost" @click="addLine">Строка</UiButton>
                <UiButton variant="ghost" @click="resetDraft">Очистить</UiButton>
                <UiButton variant="ghost" @click="printEstimate">Печать</UiButton>
                <UiButton @click="createOrder">Создать заказ</UiButton>
                <UiButton
                    v-for="item in atelierDefaults()"
                    :key="item.id"
                    variant="ghost"
                    @click="title = item.title; discount = 0; lines = [{id: createId('e'), kind: 'work', title: item.note, qty: 1, price: item.total}]"
                >{{ item.title }}</UiButton>
            </div>
        </div>

        <aside class="page-estimate__links no-print">
            <p class="page-estimate__links-title">Заказать материалы</p>
            <ResourceLinks kind="materials" compact />
        </aside>

        <section class="page-estimate__sheet print-estimate">
            <table class="page-estimate__table">
                <thead>
                    <tr>
                        <th class="page-estimate__th">Тип</th>
                        <th class="page-estimate__th">Позиция</th>
                        <th class="page-estimate__th">Кол-во</th>
                        <th class="page-estimate__th">Цена</th>
                        <th class="page-estimate__th">Сумма</th>
                        <th class="page-estimate__th no-print" />
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="line in lines" :key="line.id">
                        <td class="page-estimate__td">
                            <select v-model="line.kind" class="page-estimate__select">
                                <option
                                    v-for="kind in ESTIMATE_LINE_KINDS"
                                    :key="kind.value"
                                    :value="kind.value"
                                >
                                    {{ kind.label }}
                                </option>
                            </select>
                        </td>
                        <td class="page-estimate__td">
                            <input v-model="line.title" class="page-estimate__input" type="text" placeholder="Что считаем" maxlength="120">
                        </td>
                        <td class="page-estimate__td">
                            <input
                                v-model.number="line.qty"
                                class="page-estimate__input page-estimate__input_num"
                                type="number"
                                min="0"
                                step="0.1"
                            >
                        </td>
                        <td class="page-estimate__td">
                            <input
                                v-model.number="line.price"
                                class="page-estimate__input page-estimate__input_num"
                                type="number"
                                min="0"
                                step="100"
                            >
                        </td>
                        <td class="page-estimate__td">
                            <span class="page-estimate__sum">
                                {{ formatMoney((line.qty || 0) * (line.price || 0)) }}
                            </span>
                        </td>
                        <td class="page-estimate__td no-print">
                            <button
                                type="button"
                                class="page-estimate__remove"
                                @click="removeLine(line.id)"
                            >
                                Удалить
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </section>

        <section class="page-estimate__totals print-estimate">
            <div class="page-estimate__total-card">
                <p class="page-estimate__total-label">Позиции</p>
                <p class="page-estimate__total-value">{{ formatMoney(subtotal) }}</p>
            </div>
            <div class="page-estimate__total-card">
                <label class="ui-field" style="margin: 0">
                    <span class="ui-field__label">Скидка, %</span>
                    <input
                        v-model.number="discount"
                        class="ui-field__control"
                        type="number"
                        min="0"
                        max="100"
                    >
                </label>
            </div>
            <div class="page-estimate__total-card page-estimate__total-card_lead">
                <p class="page-estimate__total-label">Итого клиенту</p>
                <p class="page-estimate__total-value">{{ formatMoney(total) }}</p>
            </div>
        </section>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/estimate' as *;
@use '@/assets/styles/components/ui-field' as *;
@use '@/assets/styles/print' as *;
</style>