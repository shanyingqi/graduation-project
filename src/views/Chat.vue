<template>
  <div class="chat-page">
    <div class="page-header">
      <h2 class="page-title">
        <el-button icon="el-icon-arrow-left" @click="$router.back()" class="back-btn">返回</el-button>
        咨询商家
        <el-button type="danger" plain size="small" icon="el-icon-warning-outline" class="report-btn"
          @click="reportVisible = true">举报</el-button>
      </h2>
    </div>

    <div class="chat-card">
      <div class="chat-header">
        <el-avatar :size="50" :src="merchant.avatar"></el-avatar>
        <div class="merchant-info">
          <div class="merchant-name">{{ merchant.name }}</div>
          <div class="merchant-status">在线</div>
        </div>
      </div>

      <div class="chat-messages" v-loading="loading" ref="chatMessagesContainer">
        <div v-for="(msg, index) in chatMessages" :key="index" :class="['message-item', msg.isMine ? 'mine' : 'other']">
          <el-avatar v-if="!msg.isMine" :size="36" :src="merchant.avatar"></el-avatar>
          <div class="message-content">
            <div class="message-bubble">
              {{ msg.content }}
            </div>
            <div class="message-time">{{ msg.time }}</div>
          </div>
          <el-avatar v-if="msg.isMine" :size="36" :src="userAvatar"></el-avatar>
        </div>
        <el-empty v-if="chatMessages.length === 0 && !loading" description="暂无消息，开始咨询吧！"></el-empty>
      </div>

      <div class="chat-input-area">
        <div class="input-wrapper">
          <el-input v-model="chatInputMessage" type="textarea" :rows="3" placeholder="请输入咨询内容..."
            @keyup.enter.ctrl="sendMessage" :disabled="!chatKeyId"></el-input>
          <div class="input-actions">
            <span class="tip">Ctrl + Enter 发送</span>
            <el-button type="primary" @click="sendMessage" :loading="sending" :disabled="!chatKeyId">
              <i class="el-icon-send"></i>
              发送
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <report-dialog :visible.sync="reportVisible" target-type="chat" :target-id="merchantId"
      :target-name="merchant.name"></report-dialog>
  </div>
</template>

<script>
import chatApi from '@/api/chat'
import auth from '@/utils/auth'
import { resolveAssetUrl, resolveUserAvatar } from '@/utils/url'
import ReportDialog from '@/components/ReportDialog.vue'

export default {
  name: 'Chat',
  components: { ReportDialog },
  data() {
    return {
      loading: false,
      sending: false,
      merchantId: null,
      userDO: null,
      chatKeyId: null,
      merchant: {
        id: null,
        name: '',
        avatar: ''
      },
      chatMessages: [],
      chatInputMessage: '',
      userAvatar: '',
      reportVisible: false
    }
  },
  created() {
    if (!auth.isAuthenticated()) {
      this.$message.warning('请先登录')
      this.$router.push('/login')
      return
    }
    this.userDO = auth.getUser()
    this.userAvatar = resolveUserAvatar(this.userDO)
    this.initChatParams()
    this.loadChatFriend()
  },
  methods: {
    initChatParams() {
      this.merchantId = this.$route.params.friendId || this.$route.params.createBy
      if (!this.merchantId) {
        this.$message.error('商家ID不能为空')
        this.$router.back()
      }
    },

    loadChatFriend() {
      this.loading = true
      chatApi.chatFriend(this.userDO.userId, this.merchantId)
        .then(res => {
          console.log('创建/获取好友响应:', res)
          this.$message.error(res.data.code)
          if (res.data.code === 0) {
            const friendData = res.data.friendDO
            if (!friendData) {
              this.$message.error('对方用户不存在')
              return
            }
            this.chatKeyId = res.data.keyId
            this.merchant = {
              id: this.merchantId,
              name: friendData.friendName || '商家',
              avatar: resolveAssetUrl(friendData.avatar || friendData.imgUrl) || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'
            }

            if (this.chatKeyId) {
              this.loadChatMessages()
            }
          } else {
            this.$message.error(res.data.msg || '获取商家信息失败')
          }
        })
        .catch(err => {
          console.error('获取商家信息失败', err)
          this.$message.error('网络错误111111，获取商家信息失败')
        })
        .finally(() => {
          this.loading = false
        })
    },

    loadChatMessages() {
      if (!this.chatKeyId) return
      this.loading = true
      chatApi.getChatMessage(this.chatKeyId)
        .then(res => {
          console.log('获取聊天消息响应:', res)
          if (res.data.code === 0) {
            const messages = res.data.data || []
            const userDO = auth.getUser()
            const userId = userDO ? userDO.userId : 0

            this.chatMessages = messages.map(msg => ({
              isMine: msg.createBy === userId,
              content: msg.content,
              time: this.formatMessageTime(msg.createTime)
            }))

            this.$nextTick(() => {
              this.scrollToBottom()
            })
          } else {
            this.$message.error(res.data.msg || '获取聊天记录失败')
          }
        })
        .catch(err => {
          console.error('获取聊天记录失败', err)
          this.$message.error('网络错误，获取聊天记录失败')
        })
        .finally(() => {
          this.loading = false
        })
    },

    sendMessage() {
      if (!this.chatKeyId) {
        this.$message.error('聊天会话未建立')
        return
      }

      if (!this.chatInputMessage.trim()) {
        this.$message.warning('请输入咨询内容')
        return
      }

      this.sending = true
      const messageData = {
        keyId: this.chatKeyId,
        content: this.chatInputMessage,
        createBy: this.userDO.userId
      }

      chatApi.saveMessage(messageData)
        .then(res => {
          console.log('发送消息响应:', res)
          if (res.data.code === 0) {
            this.chatInputMessage = ''
            this.loadChatMessages()
          } else {
            this.$message.error(res.data.msg || '发送失败')
          }
        })
        .catch(err => {
          console.error('发送消息失败', err)
          this.$message.error('网络错误，发送失败')
        })
        .finally(() => {
          this.sending = false
        })
    },

    formatMessageTime(timeStr) {
      if (!timeStr) return ''
      const date = new Date(timeStr)
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      return `${hours}:${minutes}`
    },

    scrollToBottom() {
      this.$nextTick(() => {
        const container = this.$refs.chatMessagesContainer
        if (container) {
          container.scrollTop = container.scrollHeight
        }
      })
    }
  }
}
</script>

<style scoped>
.chat-page {
  padding: 30px;
  min-height: calc(100vh - 70px);
}

.page-header {
  margin-bottom: 24px;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #1a1a2e;
  position: relative;
  padding-left: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.report-btn {
  margin-left: auto;
}

.page-title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 24px;
  background: linear-gradient(180deg, #667eea 0%, #764ba2 100%);
  border-radius: 2px;
}

.back-btn {
  margin-left: -16px;
  padding: 0;
}

.chat-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  height: calc(100vh - 200px);
  min-height: 600px;
}

.chat-header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px 16px 0 0;
  color: white;
}

.merchant-info {
  flex: 1;
}

.merchant-name {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 4px;
}

.merchant-status {
  font-size: 14px;
  opacity: 0.9;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  background: linear-gradient(180deg, #f8f9fa 0%, #f1f5f9 100%);
}

.message-item {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.message-item.mine {
  flex-direction: row-reverse;
}

.message-content {
  display: flex;
  flex-direction: column;
  max-width: 60%;
}

.message-item.mine .message-content {
  align-items: flex-end;
}

.message-bubble {
  padding: 12px 16px;
  border-radius: 12px;
  font-size: 15px;
  line-height: 1.6;
  word-wrap: break-word;
}

.message-item.other .message-bubble {
  background: white;
  border: none;
  border-bottom-left-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.message-item.mine .message-bubble {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-bottom-right-radius: 4px;
}

.message-time {
  font-size: 12px;
  color: #909399;
  margin-top: 6px;
  padding: 0 4px;
}

.chat-input-area {
  padding: 24px;
  background: white;
  border-top: 1px solid #e8e8e8;
}

.input-wrapper {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.input-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tip {
  font-size: 12px;
  color: #909399;
}
</style>
