<template>
    <div class="layout-default">
        <AppSidebar />
        <div class="layout-default__main">
            <AppTopbar />
            <main class="layout-default__content">
                <div class="layout-default__inner">
                    <slot />
                </div>
            </main>
        </div>
        <AppModals />
        <UiConfirm />
        <AppToast />
        <JobPeek />
        <WorkspaceGate />
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/layouts/default' as *;
</style>
