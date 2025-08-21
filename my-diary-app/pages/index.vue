<template>
  <div class="p-4">
    <h1 class="text-2xl font-bold mb-4">AI 日記作成チャット</h1>

    <!-- モード切り替え -->
    <div class="mb-4">
      <label class="mr-4">
        <input
          type="radio"
          value="question"
          v-model="mode"
          class="mr-1"
        />
        質問してくるモード
      </label>
      <label class="mr-4">
        <input
          type="radio"
          value="listener"
          v-model="mode"
          class="mr-1"
        />
        聞き役モード
      </label>
      <label>
        <input
          type="radio"
          value="flow"
          v-model="mode"
          class="mr-1"
        />
        話題を適度に切り替えるモード
      </label>
    </div>

    <!-- 性別切り替え -->
    <div class="mb-4">
      <label class="mr-4">
        <input
          type="radio"
          value="male"
          v-model="gender"
          class="mr-1"
        />
        男性
      </label>
      <label class="mr-4">
        <input
          type="radio"
          value="female"
          v-model="gender"
          class="mr-1"
        />
        女性
      </label>
      <label>
        <input
          type="radio"
          value="none"
          v-model="gender"
          class="mr-1"
        />
        無設定
      </label>
    </div>

    <!-- 要約スタイル切り替え -->
    <div class="mb-4">
      <span class="font-bold mr-2">要約スタイル：</span>
      <label class="mr-4">
        <input
          type="radio"
          value="emotion"
          v-model="summaryStyle"
          class="mr-1"
        />
        感情優位
      </label>
      <label class="mr-4">
        <input
          type="radio"
          value="facts"
          v-model="summaryStyle"
          class="mr-1"
        />
        事実優位
      </label>
      <label class="mr-4">
        <input
          type="radio"
          value="balanced"
          v-model="summaryStyle"
          class="mr-1"
        />
        中間
      </label>
      <label>
        <input
          type="radio"
          value="issues"
          v-model="summaryStyle"
          class="mr-1"
        />
        問題提起
      </label>
    </div>

    <!-- チャット履歴 -->
    <div
      v-for="msg in messages"
      :key="msg.id"
      class="mb-2 flex"
      :class="msg.role === 'user' ? 'justify-end' : 'justify-start'"
    >
      <div
        :class="msg.role === 'user'
          ? 'bg-blue-500 text-white rounded-lg p-2 max-w-xs'
          : 'bg-gray-300 text-black rounded-lg p-2 max-w-xs'"
      >
        {{ msg.content }}
      </div>
    </div>

    <!-- 入力エリア -->
    <div class="mt-4 flex gap-2">
      <input
        v-model="input"
        @keyup.enter="sendMessage"
        class="border p-2 flex-1"
        placeholder="メッセージを入力"
        :disabled="loading"
      />
      <button
        @click="sendMessage"
        class="bg-blue-500 text-white px-4 py-2"
        :disabled="loading"
      >
        送信
      </button>
      <button
        @click="summarize"
        class="bg-green-500 text-white px-4 py-2"
        :disabled="loading"
      >
        会話を日記にまとめる
      </button>
    </div>

    <!-- 日記要約表示 -->
    <div v-if="summary" class="mt-6 p-4 border">
      <h2 class="text-lg font-bold mb-2">要約（日記）</h2>
      <p>{{ summary }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useFetch } from '#app'

const input = ref('')
const messages = ref<{ id: number; role: string; content: string }[]>([])
const summary = ref('')
const mode = ref<'question' | 'listener' | 'flow'>('question')
const gender = ref<'male' | 'female' | 'none'>('none')
const summaryStyle = ref<'emotion' | 'facts' | 'balanced' | 'issues'>('balanced')
const loading = ref(false)

// 初期メッセージ表示
onMounted(() => {
  messages.value.push({
    id: Date.now(),
    role: 'assistant',
    content: 'こんにちは！今日はどんなことがありましたか？'
  })
})

const sendMessage = async () => {
  if (!input.value || loading.value) return

  const userInput = input.value
  input.value = ''
  loading.value = true

  messages.value.push({
    id: Date.now(),
    role: 'user',
    content: userInput
  })

  try {
    const { data } = await useFetch('/api/chat', {
      method: 'POST',
      body: {
        mode: mode.value,
        gender: gender.value,
        messages: messages.value.map((m) => ({
          role: m.role === 'user' ? 'user' : 'assistant',
          content: m.content
        }))
      }
    })

    messages.value.push({
      id: Date.now() + 1,
      role: 'assistant',
      content: data.value?.reply || ''
    })
  } finally {
    loading.value = false
  }
}

const summarize = async () => {
  if (loading.value) return

  loading.value = true
  try {
    const { data } = await useFetch('/api/summarize', {
      method: 'POST',
      body: {
        summaryStyle: summaryStyle.value,
        messages: messages.value.map((m) => ({
          role: m.role === 'user' ? 'user' : 'assistant',
          content: m.content
        }))
      }
    })

    summary.value = data.value?.summary || ''
  } finally {
    loading.value = false
  }
}
</script>
