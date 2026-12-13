<script setup lang="ts">
const client = defineModel<string>({required:true})
const store = useWorkspaceStore()
const query = ref('')
const adding = ref(!store.clients.length)
const name = ref('')
const phone = ref('')
const selected = computed(() => store.getClient(client.value))
const matches = computed(() => {
    const term = query.value.trim().toLowerCase()
    const digits = term.replace(/\D/g,'')
    return store.clients.filter(c => c.name.toLowerCase().includes(term)
        || (digits && c.phone.replace(/\D/g,'').includes(digits)))
})
function choose(id: string) {
    client.value = id
    query.value = ''
    adding.value = false
}
function resolve() {
    if (!adding.value) return selected.value?.id
    const saved = store.saveClient({name:name.value,phone:phone.value,note:''})
    if (saved) choose(saved.id)
    return saved?.id
}
defineExpose({resolve})
</script>

<template>
    <div class="job-client">
        <div class="caption">
            <span>Клиент</span>
            <button v-if="selected" type="button" @click="choose('')">Изменить</button>
            <button v-else-if="adding && store.clients.length" type="button" @click="adding = false">Выбрать из списка</button>
            <button v-else-if="!adding" type="button" @click="adding = true">+ Новый клиент</button>
        </div>
        <template v-if="adding">
            <input v-model.trim="name" class="ui-field__control" placeholder="Имя или компания" aria-label="Имя или компания" maxlength="120" required>
            <input v-model="phone" class="ui-field__control" type="tel" placeholder="Телефон, если есть" aria-label="Телефон" maxlength="40">
        </template>
        <button v-else-if="selected" type="button" class="client-row" @click="choose('')">
            {{ selected.name }} <small>{{ selected.phone }}</small>
        </button>
        <template v-else>
            <input v-model="query" type="search" class="ui-field__control" aria-label="Поиск клиента" placeholder="Имя или телефон">
            <div class="results">
                <button v-for="c in matches" :key="c.id" type="button" class="client-row" @click="choose(c.id)">
                    {{ c.name }} <small>{{ c.phone }}</small>
                </button>
                <p v-if="!matches.length">Клиент не найден. Можно добавить нового.</p>
            </div>
        </template>
    </div>
</template>

<style scoped>
.job-client { display:grid; gap:7px; font-size:14px; margin-bottom:16px }
.caption,.client-row { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap }
.caption { font-weight:550; font-size:13px }
button { cursor:pointer; font:inherit; color:var(--color-accent) }
.results { max-height:142px; overflow:auto; border:1px solid var(--color-line-soft); border-radius:12px }
.client-row,.results p { width:100%; min-height:44px; padding:10px 12px; color:inherit; background:var(--color-ground); text-align:left; overflow-wrap:anywhere }
.job-client > .client-row { border-radius:12px }
small { color:var(--color-muted); font-size:13px }
.client-row:hover,.client-row:focus-visible { background:var(--color-accent-soft); color:var(--color-accent) }
</style>
