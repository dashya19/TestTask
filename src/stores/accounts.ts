import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export interface AccountTag {
  text: string
}

export interface Account {
  id: string
  labels: string
  type: 'local' | 'ldap'
  login: string
  password: string | null
  isValid: boolean
}

export const useAccountsStore = defineStore('accounts', () => {
  const accounts = ref<Account[]>([])

  const loadFromStorage = () => {
    const saved = localStorage.getItem('accounts')
    if (saved) {
      try {
        accounts.value = JSON.parse(saved)
      } catch (e) {
        console.error('Error loading accounts from localStorage:', e)
        accounts.value = []
      }
    }
  }

  watch(accounts, (newAccounts) => {
    localStorage.setItem('accounts', JSON.stringify(newAccounts))
  }, { deep: true })

  const addAccount = () => {
    const newAccount: Account = {
      id: Date.now().toString(),
      labels: '',
      type: 'local',
      login: '',
      password: '',
      isValid: false
    }
    accounts.value.push(newAccount)
    return newAccount.id
  }

  const updateAccount = (id: string, updates: Partial<Account>) => {
    const account = accounts.value.find(acc => acc.id === id)
    if (account) {
      Object.assign(account, updates)
    }
  }

  const deleteAccount = (id: string) => {
    const index = accounts.value.findIndex(acc => acc.id === id)
    if (index !== -1) {
      accounts.value.splice(index, 1)
    }
  }

  const validateAccount = (account: Account): boolean => {
    let valid = true
    
    if (!account.login.trim() || account.login.length > 100) {
      valid = false
    }
    
    if (account.type === 'local' && (!account.password || account.password.length > 100)) {
      valid = false
    }
    
    if (account.labels.length > 50) {
      valid = false
    }
    
    return valid
  }

  const parseLabels = (labels: string): AccountTag[] => {
    if (!labels.trim()) return []
    
    return labels.split(';')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0)
      .map(tag => ({ text: tag }))
  }

  loadFromStorage()

  return {
    accounts,
    addAccount,
    updateAccount,
    deleteAccount,
    validateAccount,
    parseLabels
  }
})