<template>
  <div id="app">
    <AccountsForm />
  </div>
</template>

<script setup lang="ts">
import AccountsForm from './components/AccountsForm.vue'
</script>

<style>
#app {
  min-height: 100vh;
  background-color: #f5f5f5;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

input, select, button {
  font-family: inherit;
  font-size: 14px;
}
</style>