import { H3Event, readBody } from 'h3'
import OpenAI from 'openai'

export default defineEventHandler(async (event: H3Event) => {
  const body = await readBody(event)

  const config = useRuntimeConfig()
  console.log('API KEY:', config.OPENAI_API_KEY)

  const openai = new OpenAI({
    apiKey: config.OPENAI_API_KEY
  })

  // summaryStyle によって systemPrompt を切り替える
  let summaryPrompt = ''

  switch (body.summaryStyle) {
    case 'emotion':
      summaryPrompt = `
You are a good diary editor.
Please read the chat history below and write a diary-style summary of about 200 characters focusing on the events and feelings of the day.
Please emphasize any changes in emotions and your feelings. The facts can be simple.
For example:
今日は午後に急に資料作成を頼まれて、すごく焦った。時間もギリギリでプレッシャーがきつかったけど、なんとか形にして出せた。でも完璧じゃない部分があって、ちょっとモヤモヤ。疲れたけど、「頑張った」って言ってもらえて少し救われた気がした。
`
      break

    case 'facts':
      summaryPrompt = `
You are a good diary editor.
Please read the chat history below and write a diary-style summary of about 200 characters, focusing on the events and facts of the day.
Please refrain from expressing emotions as much as possible.
For example:
午後、上司から資料作成を依頼される。期限は定時まで。急な対応だったが、最低限のクオリティで資料を提出。一部妥協した点あり。特に上司からのコメントはなし。作業量・時間ともにやや過負荷。
`
      break

    case 'balanced':
      summaryPrompt = `
You're a good diary editor.
Read the chat history below and write a diary-style summary of the day's events in about 200 characters.
Include a good balance of facts and feelings.
For example:


午後イチで資料作成の指示。定時までと時間はなかったが、最低限の内容で提出完了。完璧ではないと感じつつも、短時間で仕上げたことには少し自信がある。疲れはしたけど、人に話して気持ちが少し軽くなった。
`
      break

    case 'issues':
      summaryPrompt = `
You are a good diary editor.
Read the chat history below and find problems and issues based on the events of the day.
Then, in about 200 characters, write a diary-style summary proposing what should be considered next.
For example:
急な資料作成を定時までに仕上げるよう依頼された。最低限の内容で提出はできたが、完璧さには欠けた。こういう突発対応が続くと、パフォーマンスや精神面への影響が気になる。自分の働き方、このままでいいのか？
`
      break

    default:
      summaryPrompt = `
あなたは優秀な日記編集者です。
以下のチャット履歴を読み、一日の出来事や感情を200文字程度で日記風にまとめてください。
`
      break
  }

  const completion = await openai.chat.completions.create({
    model: 'gpt-4.1-mini',
    messages: [
      { role: 'system', content: summaryPrompt },
      ...(body.messages || [])
    ]
  })

  const summary = completion.choices[0].message.content

  return { summary }
})
