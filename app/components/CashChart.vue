<script setup lang="ts">
import {cashTimeline, cashTotals} from '@/utils/cashFlow'
import {formatMoney} from '@/utils/format'
import type {MoneyRow} from '@/stores/workspace'
import type {MoneyPeriod} from '@/stores/settings'

const props = defineProps<{rows:MoneyRow[]; period:MoneyPeriod}>()
const selected = defineModel<string>({required:true})
const hover = ref('')
const points = computed(() => cashTimeline(props.rows, props.period))
const total = computed(() => cashTotals(props.rows))
const peak = computed(() => Math.max(1,...points.value.map(p => Math.max(p.payments+p.other,p.expenses))))
const active = computed(() => points.value.find(p => p.key === (hover.value || selected.value)))
function label(key:string, short=false) {
    if (key.length === 7) return new Date(key+'-01T12:00:00').toLocaleString('ru',{month:'short',year:short?'2-digit':'numeric'})
    return short ? key.slice(-2) : new Date(key+'T12:00:00').toLocaleString('ru',{month:'long',day:'numeric'})
}
function height(amount:number) {
    return amount ? 'max(3px,' + amount / peak.value * 100 + '%)' : '0'
}
const compact = new Intl.NumberFormat('ru',{notation:'compact',maximumFractionDigits:1})
</script>

<template>
    <section class="flow">
        <header>
            <h2>Движение денег</h2>
            <button v-if="selected" type="button" @click="selected = ''">Сбросить дату ×</button>
            <span v-else>{{ period === 'all' ? 'По месяцам' : 'По дням' }}</span>
        </header>
        <div class="legend">
            <span><i class="pay" />Оплаты заказов <b>{{ formatMoney((active || total).payments) }}</b></span>
            <span><i class="other" />Прочие поступления <b>{{ formatMoney((active || total).other) }}</b></span>
            <span><i class="out" />Расходы <b>{{ formatMoney((active || total).expenses) }}</b></span>
        </div>
        <div v-if="rows.length" class="plot">
            <div class="axis"><span>{{ compact.format(peak) }}</span><span>{{ compact.format(peak/2) }}</span><span>0</span></div>
            <div class="scroll">
                <div class="columns" :style="{minWidth:points.length * (period === 'all' ? 72 : 26) + 'px'}" @mouseleave="hover = ''">
                    <button v-for="p in points" :key="p.key" type="button" :aria-pressed="selected === p.key"
                        :aria-label="label(p.key) + ', оплаты ' + p.payments + ', прочие поступления ' + p.other + ', расходы ' + p.expenses"
                        @mouseenter="hover = p.key" @focus="hover = p.key" @blur="hover = ''"
                        @click="selected = selected === p.key ? '' : p.key; hover = ''">
                        <span class="bars">
                            <span class="stack">
                                <i class="other" :style="{height:height(p.other)}" />
                                <i class="pay" :style="{height:height(p.payments)}" />
                            </span>
                            <i class="out" :style="{height:height(p.expenses)}" />
                        </span>
                        <small>{{ label(p.key,true) }}</small>
                    </button>
                </div>
            </div>
        </div>
        <p v-else>Добавьте оплату или расход, чтобы увидеть график.</p>
        <p v-if="active">{{ label(active.key) }} · Операций {{ active.size }} · Изменение {{ formatMoney(active.net) }}</p>
        <p v-else-if="rows.length">Выберите столбец, чтобы отфильтровать ленту операций.</p>
        <h3>Статистика за весь выбранный период</h3>
        <div class="metrics">
            <span>Оплат по заказам<b>{{ total.count }}</b></span>
            <span>Средняя оплата<b>{{ total.count ? formatMoney(Math.round(total.payments / total.count)) : '—' }}</b></span>
            <span>Расходы от поступлений<b>{{ total.payments + total.other ? Math.round(total.expenses * 100 / (total.payments + total.other)) + ' %' : '—' }}</b></span>
        </div>
    </section>
</template>

<style scoped>
.flow { --line:var(--color-line-soft); min-width:0; background:var(--color-sheet-raised); border:1px solid var(--line); padding:clamp(14px,2vw,26px); border-radius:18px; font-size:13px; font-variant-numeric:tabular-nums }
header,.legend,.metrics { display:flex; flex-wrap:wrap; align-items:center; gap:12px 26px; color:var(--color-muted) }
header { justify-content:space-between }
h2 { font-size:20px; letter-spacing:-.03em; color:var(--color-ink); font-weight:600 }
button { color:var(--color-accent); cursor:pointer; padding:0; font:inherit; background:none; border:0 }
.legend { margin:20px 0 }
.legend span { display:flex; gap:7px; align-items:center; flex-wrap:wrap }
b { color:var(--color-ink); font-weight:600 }
i { display:block; border-radius:4px 4px 0 0 }
.legend i { width:10px; height:10px; border-radius:3px }
.pay { background:#7452ec }
.other { background:#21ba98 }
.out { background:#fa8764 }
.plot { display:flex; gap:8px; color:var(--color-muted); font-size:12px }
.axis { display:flex; flex-direction:column; justify-content:space-between; height:192px; text-align:right; white-space:nowrap }
.scroll { overflow-x:auto; flex:1 }
.columns { display:flex; margin-top:6px; background:repeating-linear-gradient(to bottom,var(--line) 0 1px,transparent 1px 90px) }
.columns button { flex:1; color:inherit; min-width:0; padding-bottom:6px }
.columns button:hover,.columns button[aria-pressed=true] { color:var(--color-accent); background:var(--color-accent-soft); border-radius:6px }
.bars { height:180px; display:flex; align-items:end; justify-content:center; gap:2px; margin-bottom:8px }
.stack,.bars > i { width:36%; max-width:32px }
.stack { display:flex; height:100%; flex-direction:column; justify-content:end }
small { font-size:11px }
p { color:var(--color-muted); margin:14px 0; line-height:1.55 }
h3 { border-top:1px solid var(--line); padding:18px 0 12px; font-size:15px; font-weight:550 }
.metrics span { flex:1 1 144px }
.metrics b { display:block; font-size:20px; margin-top:4px }
</style>
