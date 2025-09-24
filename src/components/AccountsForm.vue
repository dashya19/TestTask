<template>
  <div class="container">
    <div class="header">
      <div class="title-with-button">
        <h1 class="title">Учетные записи</h1>
        <button class="add-button" @click="addNewAccount">
          <img src="../assets/icons/plus.svg" alt="Добавить" class="icon small-icon" />
        </button>
      </div>
    </div>

    <div class="help-text">
      <i>?</i>
      <span>Для указания нескольких меток для одной пары логин/пароль используйте разделитель ;</span>
    </div>

    <div class="accounts-list">
      <div class="labels-header">
        <span>Метки</span>
        <span>Тип записи</span>
        <span>Логин</span>
        <span>Пароль</span>
        <span></span>
      </div>

      <div v-for="account in accounts" :key="account.id" class="account-item" :class="{ 'ldap-account': account.type === 'ldap' }">
        <!-- Метки -->
        <div class="form-group labels-group">
          <input
            v-model="account.labels"
            type="text"
            class="input-field"
            :class="{ error: account.labels.length > 50 }"
            placeholder="Введите метки через ;"
            @blur="validateAccount(account)"
          />
          <div v-if="account.labels.length > 50" class="error-message">
            Максимум 50 символов
          </div>
          <div v-if="parseLabels(account.labels).length > 0" class="tags-display">
            <span
              v-for="(tag, index) in parseLabels(account.labels)"
              :key="index"
              class="tag"
            >
              {{ tag.text }}
            </span>
          </div>
        </div>

        <!-- Тип записи -->
        <div class="form-group type-group">
          <select
            v-model="account.type"
            class="select-field"
            @change="onTypeChange(account)"
          >
            <option value="local">Локальная</option>
            <option value="ldap">LDAP</option>
          </select>
        </div>

        <!-- Логин -->
        <div class="form-group login-group">
          <input
            v-model="account.login"
            type="text"
            class="input-field"
            :class="{ error: !isLoginValid(account) }"
            placeholder="Введите логин"
            @blur="validateAccount(account)"
          />
          <div v-if="!isLoginValid(account)" class="error-message">
            {{ getLoginErrorMessage(account) }}
          </div>
        </div>

        <!-- Пароль для локальных записей -->
        <div v-if="account.type === 'local'" class="form-group password-group">
          <div class="password-field-wrapper">
            <input
              v-model="account.password"
              :type="showPassword[account.id] ? 'text' : 'password'"
              class="input-field password-input"
              :class="{ error: !isPasswordValid(account) }"
              placeholder="Введите пароль"
              @blur="validateAccount(account)"
            />
            <button
              class="password-toggle"
              @click="togglePasswordVisibility(account.id)"
              type="button"
            >
              <img 
                :src="showPassword[account.id] ? eyeSlashIcon : eyeIcon" 
                :alt="showPassword[account.id] ? 'Скрыть пароль' : 'Показать пароль'"
                class="icon"
              />
            </button>
          </div>
          <div v-if="!isPasswordValid(account)" class="error-message">
            Пароль обязателен (макс. 100 символов)
          </div>
        </div>

        <div v-else class="form-group password-group">
          <!-- Пустой div для сохранения структуры сетки -->
        </div>

        <div class="delete-button-container">
          <button class="delete-button" @click="deleteAccount(account.id)" type="button">
            <img src="../assets/icons/trash.svg" alt="Удалить" class="icon" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAccountsStore, type Account } from '../stores/accounts'

// Импортируем иконки
import eyeIcon from '../assets/icons/eye.svg'
import eyeSlashIcon from '../assets/icons/eye-slash.svg'

const accountsStore = useAccountsStore()

const accounts = computed(() => accountsStore.accounts)
const showPassword = ref<{ [key: string]: boolean }>({})

const addNewAccount = () => {
  const newId = accountsStore.addAccount()
  showPassword.value[newId] = false
}

const deleteAccount = (id: string) => {
  accountsStore.deleteAccount(id)
  delete showPassword.value[id]
}

const togglePasswordVisibility = (id: string) => {
  showPassword.value[id] = !showPassword.value[id]
}

const onTypeChange = (account: Account) => {
  if (account.type === 'ldap') {
    account.password = null
  } else if (account.type === 'local' && account.password === null) {
    account.password = ''
  }
  validateAccount(account)
}

const validateAccount = (account: Account) => {
  account.isValid = accountsStore.validateAccount(account)
  accountsStore.updateAccount(account.id, { isValid: account.isValid })
}

const isLoginValid = (account: Account): boolean => {
  return account.login.trim().length > 0 && account.login.length <= 100
}

const isPasswordValid = (account: Account): boolean => {
  if (account.type === 'ldap') return true
  return account.password !== null && 
         account.password.length > 0 && 
         account.password.length <= 100
}

const getLoginErrorMessage = (account: Account): string => {
  if (!account.login.trim()) return 'Логин обязателен'
  if (account.login.length > 100) return 'Максимум 100 символов'
  return ''
}

const parseLabels = accountsStore.parseLabels
</script>

<style scoped>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.title {
  font-size: 24px;
  font-weight: 600;
  color: #2c3e50;
}

.title-with-button {
  display: flex;
  align-items: center;
  gap: 8px; /* небольшой отступ */
}

.icon.small-icon {
  width: 14px;
  height: 14px;
}

.add-button {
  background: white;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-left: 16px;
}

.add-button:hover {
  border-color: #409eff;
}

.icon {
  width: 20px;
  height: 20px;
  display: block;
}

.help-text {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
  font-size: 14px;
  color: #666;
}

.help-text i {
  background: #666;
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-style: normal;
  font-size: 12px;
}

.accounts-list {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.labels-header {
  display: grid;
  grid-template-columns: 2fr 1fr 1.5fr 1.5fr 60px;
  gap: 16px;
  padding: 16px;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
  font-weight: 600;
  color: #495057;
  align-items: center;
}

.account-item {
  display: grid;
  grid-template-columns: 2fr 1fr 1.5fr 1.5fr 60px;
  gap: 16px;
  padding: 16px;
  border-bottom: 1px solid #e9ecef;
  align-items: start;
}

.account-item:last-child {
  border-bottom: none;
}

.account-item.ldap-account {
  grid-template-columns: 2fr 1fr 3fr 60px;
}

.account-item.ldap-account .login-group {
  grid-column: 3;
}

.account-item.ldap-account .password-group {
  display: none;
}

.account-item.ldap-account .delete-button-container {
  grid-column: 4;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-height: 60px;
}

.input-field {
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s ease;
  width: 100%;
  height: 40px;
}

.input-field:focus {
  outline: none;
  border-color: #409eff;
}

.input-field.error {
  border-color: #f56c6c;
}

.select-field {
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  width: 100%;
  height: 40px;
  appearance: auto;
  background-image: none;
  padding-right: 12px;
}

.select-field:focus {
  outline: none;
  border-color: #409eff;
}

.error-message {
  font-size: 12px;
  color: #f56c6c;
  margin-top: 4px;
}

.tags-display {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 4px;
}

.tag {
  background: #e9ecef;
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 12px;
  color: #495057;
}

.password-field-wrapper {
  position: relative;
  width: 100%;
}

.password-input {
  padding-right: 40px;
}

.password-toggle {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  color: #666;
  padding: 4px;
  z-index: 2;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.password-toggle:hover .icon {
  opacity: 0.7;
}

.delete-button-container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
}

.delete-button {
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  transition: background-color 0.3s ease;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.delete-button:hover {
  background: #fee;
}

@media (max-width: 768px) {
  .container {
    padding: 10px;
  }
  
  .labels-header {
    display: none;
  }
  
  .account-item {
    grid-template-columns: 1fr auto;
    gap: 12px;
    padding: 12px;
    border: 1px solid #e9ecef;
    border-radius: 6px;
    margin-bottom: 12px;
    background: #fafafa;
    position: relative;
  }
  
  .account-item.ldap-account {
    grid-template-columns: 1fr auto;
  }
  
  .account-item.ldap-account .login-group {
    grid-column: 1;
  }
  
  .account-item.ldap-account .password-group {
    display: none;
  }
  
  .account-item:last-child {
    margin-bottom: 0;
  }
  
  .form-group {
    grid-column: 1;
    min-height: auto;
  }
  
  .delete-button-container {
    grid-column: 2;
    grid-row: 1;
    align-self: start;
  }
  
  .header {
    flex-direction: column;
    gap: 15px;
    align-items: flex-start;
  }
  
  .add-button {
    margin-left: 0;
    align-self: flex-start;
  }
  
  .form-group::before {
    content: attr(data-label);
    font-weight: 600;
    font-size: 12px;
    color: #666;
    margin-bottom: 4px;
  }
  
  .labels-group::before { content: "Метки"; }
  .type-group::before { content: "Тип записи"; }
  .login-group::before { content: "Логин"; }
  .password-group::before { content: "Пароль"; }
}
</style>