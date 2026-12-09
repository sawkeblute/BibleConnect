<script setup lang="ts">
interface DropdownOption { value: string; label: string }
interface DropdownGroup { label: string; options: DropdownOption[] }

const props = withDefaults(defineProps<{
  modelValue: string
  label: string
  options?: DropdownOption[]
  groups?: DropdownGroup[]
  compact?: boolean
  searchable?: boolean
}>(), { options: () => [], groups: () => [], compact: false, searchable: false })
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const root = ref<HTMLElement | null>(null)
const searchInput = ref<HTMLInputElement | null>(null)
const open = ref(false)
const opensUp = ref(false)
const listMaxHeight = ref(310)
const filter = ref('')
const menuId = useId()
const allOptions = computed(() => props.groups.length ? props.groups.flatMap(group => group.options) : props.options)
const selectedLabel = computed(() => allOptions.value.find(option => option.value === props.modelValue)?.label ?? 'Choose an option')
const filteredGroups = computed(() => props.groups.map(group => ({
  label: group.label,
  options: group.options.filter(option => option.label.toLowerCase().includes(filter.value.toLowerCase())),
})).filter(group => group.options.length))
const filteredOptions = computed(() => props.options.filter(option => option.label.toLowerCase().includes(filter.value.toLowerCase())))

function close(restoreFocus = false) {
  open.value = false
  filter.value = ''
  if (restoreFocus) nextTick(() => root.value?.querySelector<HTMLButtonElement>('.dropdown-trigger')?.focus())
}

function toggle() {
  if (open.value) return close()
  const bounds = root.value?.getBoundingClientRect()
  if (bounds) {
    const below = window.innerHeight - bounds.bottom - 12
    const above = bounds.top - 80
    const preferredHeight = (props.searchable ? 64 : 14) + Math.min(310, window.innerHeight * .48)
    opensUp.value = below < preferredHeight && above > below
    const space = opensUp.value ? above : below
    listMaxHeight.value = Math.max(64, Math.min(310, space - (props.searchable ? 64 : 14)))
  }
  open.value = true
  if (props.searchable) nextTick(() => searchInput.value?.focus())
}

function select(value: string) {
  emit('update:modelValue', value)
  close(true)
}

function optionButtons() {
  return [...(root.value?.querySelectorAll<HTMLButtonElement>('[role="option"]') ?? [])]
}

function focusOption(index: number) {
  const buttons = optionButtons()
  if (buttons.length) buttons[Math.max(0, Math.min(index, buttons.length - 1))]?.focus()
}

function onTriggerKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    if (!open.value) toggle()
    if (!props.searchable) nextTick(() => focusOption(event.key === 'ArrowDown' ? 0 : optionButtons().length - 1))
  }
}

function onMenuKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') { event.preventDefault(); close(true); return }
  if (event.key === 'Tab') { close(); return }
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  const buttons = optionButtons()
  const current = buttons.findIndex(button => button === document.activeElement)
  if (event.key === 'Home') focusOption(0)
  else if (event.key === 'End') focusOption(buttons.length - 1)
  else if (event.key === 'ArrowDown') focusOption(current + 1)
  else if (current <= 0 && props.searchable) searchInput.value?.focus()
  else focusOption(current - 1)
}

function onPointerDown(event: PointerEvent) {
  if (open.value && !root.value?.contains(event.target as Node)) close()
}

onMounted(() => document.addEventListener('pointerdown', onPointerDown))
onUnmounted(() => document.removeEventListener('pointerdown', onPointerDown))
</script>

<template>
  <div ref="root" class="app-dropdown" :class="{ compact, open, 'opens-up': opensUp }" :style="{ '--dropdown-list-max-height': `${listMaxHeight}px` }">
    <button class="dropdown-trigger" type="button" :aria-label="`${label}: ${selectedLabel}`" aria-haspopup="listbox" :aria-expanded="open" :aria-controls="open ? menuId : undefined" @click="toggle" @keydown="onTriggerKeydown">
      <span>{{ selectedLabel }}</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
    </button>
    <div v-if="open" :id="menuId" class="dropdown-menu" @keydown="onMenuKeydown">
      <label v-if="searchable" class="dropdown-search"><AppIcon name="search" /><input ref="searchInput" v-model="filter" type="search" :aria-label="`Search ${label.toLowerCase()}`" placeholder="Find a book" @keydown.down.prevent="focusOption(0)"></label>
      <div class="dropdown-list" role="listbox" :aria-label="label">
        <template v-if="groups.length">
          <div v-for="group in filteredGroups" :key="group.label" class="dropdown-group" role="group" :aria-label="group.label">
            <div class="dropdown-group-label">{{ group.label }}</div>
            <button v-for="option in group.options" :key="option.value" type="button" role="option" :aria-selected="option.value === modelValue" :class="{ selected: option.value === modelValue }" @click="select(option.value)">{{ option.label }}<span v-if="option.value === modelValue" aria-hidden="true">✓</span></button>
          </div>
        </template>
        <button v-for="option in filteredOptions" :key="option.value" type="button" role="option" :aria-selected="option.value === modelValue" :class="{ selected: option.value === modelValue }" @click="select(option.value)">{{ option.label }}<span v-if="option.value === modelValue" aria-hidden="true">✓</span></button>
        <p v-if="!filteredGroups.length && !filteredOptions.length" class="dropdown-empty">No matching books</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.app-dropdown { position: relative; min-width: 0; width: 100%; }
.app-dropdown.open { z-index: 50; }
.dropdown-trigger { width: 100%; min-height: 48px; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 0 14px; border: 1px solid var(--line); border-radius: 9px; background: var(--surface-2); color: var(--text); text-align: left; font-size: 15px; font-weight: 600; transition: border-color .18s, background .18s; }
.dropdown-trigger:hover, .app-dropdown.open .dropdown-trigger { border-color: var(--accent); background: var(--accent-soft); }
.dropdown-trigger > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dropdown-trigger svg { width: 17px; height: 17px; flex: 0 0 auto; color: var(--muted); transition: transform .18s; }
.app-dropdown.open .dropdown-trigger svg { transform: rotate(180deg); }
.dropdown-menu { position: absolute; z-index: 60; top: calc(100% + 6px); left: 0; width: max(100%, 230px); max-width: min(350px, calc(100vw - 24px)); padding: 7px; border: 1px solid var(--line); border-radius: 11px; background: var(--surface); color: var(--text); box-shadow: 0 18px 45px rgb(0 0 0 / .28); }
.opens-up .dropdown-menu { top: auto; bottom: calc(100% + 6px); }
.dropdown-search { height: 40px; display: flex; align-items: center; gap: 8px; margin-bottom: 6px; padding: 0 10px; border: 1px solid var(--line); border-radius: 7px; background: var(--surface-2); color: var(--muted); }
.dropdown-search:focus-within { border-color: var(--accent); }
.dropdown-search input { min-width: 0; width: 100%; border: 0; outline: 0; background: transparent; color: var(--text); font-size: 14px; }
.dropdown-search input::placeholder { color: var(--muted); }
.dropdown-list { max-height: var(--dropdown-list-max-height); overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: var(--surface-3) transparent; }
.dropdown-group + .dropdown-group { margin-top: 5px; }
.dropdown-group-label { position: sticky; z-index: 1; top: 0; padding: 8px 10px 6px; background: var(--surface); color: var(--muted); font-size: 11px; font-weight: 800; letter-spacing: .8px; text-transform: uppercase; }
.dropdown-list button { width: 100%; min-height: 39px; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 10px; border: 0; border-radius: 7px; background: transparent; color: var(--text); text-align: left; font-size: 14px; }
.dropdown-list button:hover, .dropdown-list button:focus-visible, .dropdown-list button.selected { background: var(--accent-soft); color: var(--accent-bright); }
.dropdown-list button span { font-weight: 800; }
.dropdown-empty { margin: 0; padding: 12px 10px; color: var(--muted); font-size: 13px; }
.app-dropdown.compact { width: 76px; }
.compact .dropdown-trigger { min-height: 38px; padding: 0 10px 0 13px; font-size: 14px; }
.compact .dropdown-trigger svg { width: 15px; height: 15px; }
.compact .dropdown-menu { width: 112px; min-width: 112px; }
.compact .dropdown-list { max-height: min(252px, var(--dropdown-list-max-height)); }
@media (max-width: 520px) { .dropdown-menu { width: 100%; max-width: none; } }
</style>
