<script setup lang="ts">
import {cashTimeline, cashTotals} from '@/utils/cashFlow'
import {formatMoney} from '@/utils/format'
import type {MoneyRow} from '@/stores/workspace'
import type {MoneyPeriod} from '@/stores/settings'

const props = defineProps<{rows:MoneyRow[]; period:MoneyPeriod}>()
const selected = defineModel<string>({required:true})
defineEmits<{add: []}>()
const series = [
    {key:'payments', title:'Оплаты заказов', icon:'payment'},
    {key:'other', title:'Прочие поступления', icon:'deposit'},
    {key:'expenses', title:'Расходы', icon:'withdrawal'},
] as const
const hover = ref('')
watch(() => props.period, () => { hover.value = '' })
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
            <slot />
        </header>
        <div class="summary">
            <div class="net">
                Изменение за период
                <strong>{{ total.net > 0 ? '+' : '' }}{{ formatMoney(total.net) }}</strong>
            </div>
            <div>Поступления<b>{{ formatMoney(total.payments + total.other) }}</b></div>
            <div>Расходы<b>{{ formatMoney(total.expenses) }}</b></div>
        </div>
        <div v-if="rows.length" class="analysis">
            <div class="plot">
                <div class="axis"><span>{{ compact.format(peak) }}</span><span>{{ compact.format(peak/2) }}</span><span>0</span></div>
                <div class="scroll">
                    <div class="columns" :style="{minWidth:points.length * (period === 'all' ? 80 : 19) + 'px'}" @mouseleave="hover = ''">
                        <button v-for="p in points" :key="p.key" type="button" :aria-pressed="selected === p.key"
                            :aria-label="label(p.key) + ', оплаты ' + p.payments + ', прочие поступления ' + p.other + ', расходы ' + p.expenses"
                            @mouseenter="hover = p.size ? p.key : ''" @focus="hover = p.size ? p.key : ''" @blur="hover = ''"
                            @click="selected = selected === p.key ? '' : p.key; hover = ''">
                            <span class="bars">
                                <span class="stack">
                                    <i v-if="p.other" class="other" :style="{height:height(p.other)}" />
                                    <i class="pay" :style="{height:height(p.payments)}" />
                                </span>
                                <i class="out" :style="{height:height(p.expenses)}" />
                            </span>
                            <small>{{ label(p.key,true) }}</small>
                        </button>
                    </div>
                </div>
            </div>
            <aside>
                <h3>{{ active ? label(active.key) : 'За период' }}</h3>
                <div v-for="item in series" :key="item.key" class="entry" :class="item.key">
                    <Glyph :name="item.icon" />
                    <div>{{ item.title }}<b>{{ formatMoney((active || total)[item.key]) }}</b></div>
                </div>
            </aside>
        </div>
        <div v-else class="empty">
            <div><h3>За этот период операций нет</h3>
                <p>График появится после первой оплаты или расхода.</p>
            </div>
            <UiButton variant="ghost" @click="$emit('add')">Добавить запись</UiButton>
        </div>
        <footer v-if="rows.length">
            <span v-if="active">{{ label(active.key) }} · Операций {{ active.size }} · Изменение {{ formatMoney(active.net) }}</span>
            <span v-else>Выберите {{ period === 'all' ? 'месяц' : 'день' }} на графике, чтобы увидеть операции.</span>
            <button v-if="selected" type="button" @click="selected = ''; hover = ''">Сбросить дату ×</button>
        </footer>
        <div v-if="rows.length" class="metrics" role="group" aria-label="Статистика за период">
            <span>Оплат по заказам<b>{{ total.count }}</b></span>
            <span>Средняя оплата<b>{{ total.count ? formatMoney(Math.round(total.payments / total.count)) : '—' }}</b></span>
            <span>Расходы от поступлений<b>{{ total.payments + total.other ? Math.round(total.expenses * 100 / (total.payments + total.other)) + ' %' : '—' }}</b></span>
        </div>
    </section>
</template>

<style scoped>
.flow { --line:var(--color-line-soft); min-width:0; background:var(--color-sheet-raised); border:1px solid var(--line); padding:clamp(14px,2vw,26px); border-radius:18px; font-size:13px; font-variant-numeric:tabular-nums }
header, footer, .empty { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px }
h2 { font-size:21px; letter-spacing:-.03em; font-weight:600 }
.flow { container-type:inline-size }
.summary,.metrics { display:grid; grid-template-columns:1.35fr 1fr 1fr; gap:16px; color:var(--color-muted) }
.summary { margin:24px 0; align-items:end }
b,strong { display:block; font-weight:560; letter-spacing:-.035em; color:var(--color-ink); margin-top:5px; line-height:1.15; overflow-wrap:anywhere }
.summary b { font-size:clamp(20px,3cqw,30px) }
.net strong { font-size:clamp(28px,4.6cqw,48px); letter-spacing:-.05em }
.analysis { display:grid; grid-template-columns:minmax(0,1fr) 24%; gap:3%; padding-top:20px; border-top:1px solid var(--line) }
aside { padding-left:clamp(16px,2.4cqw,32px); border-left:1px solid var(--line); display:flex; flex-direction:column; justify-content:space-between; gap:12px }
h3 { font-weight:550; font-size:15px; letter-spacing:-.015em }
.entry { display:flex; align-items:center; gap:12px; color:var(--color-muted) }
.entry b { font-size:19px }
.entry svg { color:var(--series); width:23px; height:23px }
.payments,.pay { --series:var(--color-ink-soft) }
.other { --series:var(--color-good) }
.expenses,.out { --series:var(--color-bad) }
i { display:block; background:var(--series); border-radius:3px 3px 0 0 }
.stack .other + .pay { border-radius:0 }
.plot { display:flex; min-width:0; gap:8px; color:var(--color-muted); font-size:12px }
.axis { display:flex; flex-direction:column; justify-content:space-between; height:192px; text-align:right; white-space:nowrap }
.scroll { overflow-x:auto; min-width:0; flex:1 }
.columns { display:flex; margin-top:6px; background:repeating-linear-gradient(to bottom,var(--line) 0 1px,transparent 1px 90px) }
.columns button { flex:1; color:inherit; min-width:0; padding:0 0 6px; cursor:pointer }
.columns button:hover,.columns button[aria-pressed=true] { color:var(--color-ink); background:color-mix(in srgb,var(--color-ink) 6%,transparent); border-radius:6px }
.bars { height:180px; display:flex; align-items:end; justify-content:center; gap:2px; margin-bottom:8px }
.stack,.bars > i { width:36%; max-width:32px }
.stack { display:flex; height:100%; flex-direction:column; justify-content:end }
small { font-size:11px }
@media (pointer:coarse) { .columns button { min-width:28px } }
footer { min-height:24px; margin:14px 0; color:var(--color-muted) }
footer button { color:var(--color-accent) }
.empty { border-top:1px solid var(--line); padding-top:20px }
.empty p { color:var(--color-muted); margin-top:6px }
.metrics { border-top:1px solid var(--line); padding-top:18px }
.metrics b { font-size:19px }
@container (max-width: 760px) {
    .analysis { grid-template-columns:100%; gap:16px }
    aside { padding:0; border:0; display:grid; grid-template-columns:repeat(3,minmax(0,1fr)) }
    aside h3 { grid-column:1/-1 }
    .entry { align-items:start; gap:7px }
    .entry b { font-size:16px }
}
@container (max-width: 530px) {
    .summary { grid-template-columns:1fr 1fr; margin:18px 0 }
    .net { grid-column:1/-1 }
    .summary b { font-size:18px }
    aside, .metrics { display:flex; flex-direction:column; gap:12px }
    .entry { align-items:center; gap:10px }
    .entry svg { width:20px; height:20px }
    .entry div,.metrics span { flex:1; display:flex; gap:8px; align-items:center; justify-content:space-between }
    .metrics b,.entry b { font-size:15px; margin:0; text-align:right }
    footer { font-size:12px }
}
</style>
