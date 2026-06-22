<template>
  <el-dialog
    :visible.sync="dialogVisible"
    title="咨询商家"
    width="700px"
    :close-on-click-modal="false"
    class="chat-dialog"
    @close="handleClose"
  >
    <div class="chat-container">
      <div class="chat-header">
        <el-avatar :size="40" :src="merchant.avatar"></el-avatar>
        <div class="chat-user-info">
          <div class="chat-user-name">{{ merchant.name }}</div>
          <div class="chat-user-status">在线</div>
        </div>
        <el-button type="text" class="report-link" icon="el-icon-warning-outline" @click="reportVisible = true">
          举报
        </el-button>
      </div>

      <div class="chat-messages" v-loading="loading" ref="chatMessagesContainer">
        <div 
          v-for="(msg, index) in chatMessages" 
          :key="index"
          :class="['message-item', msg.isMine ? 'mine' : 'other']"
        >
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
          <el-input
            v-model="chatInputMessage"
            type="textarea"
            :rows="3"
            placeholder="请输入咨询内容..."
            @keyup.enter.ctrl="sendMessage"
            :disabled="!chatKeyId"
          ></el-input>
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
    <report-dialog
      :visible.sync="reportVisible"
      target-type="chat"
      :target-id="merchantId"
      :target-name="merchant.name"
    ></report-dialog>
   </el-dialog>
 </template>

<script>
import chatApi from '@/api/chat'
import auth from '@/utils/auth'
import { resolveAssetUrl, resolveUserAvatar } from '@/utils/url'
import ReportDialog from '@/components/ReportDialog.vue'

export default {
  name: 'ChatDialog',
  components: { ReportDialog },
  data() {
    return {
      dialogVisible: false,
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
      messageTimer: null,
      reportVisible: false
    }
  },
  methods: {
    open(merchantId) {
      this.merchantId = merchantId
      if (!auth.isAuthenticated()) {
        this.$message.warning('请先登录')
        this.$router.push('/login')
        return
      }
      
      this.userDO = auth.getUser()
      this.userAvatar = resolveUserAvatar(this.userDO)
      this.dialogVisible = true
      this.loadChatFriend()
      this.startMessagePolling()
    },
    
    loadChatFriend() {
      
      this.loading = true
      const userId = this.userDO ? this.userDO.userId : 0
      
      chatApi.chatFriend(userId, this.merchantId)
        .then(res => {
          console.log('创建/获取好友响应:', res)
          if (res.data.code === 0) {
            const friendData = res.data.friendDO
            this.chatKeyId = res.data.keyId
            this.merchant = {
              id: this.merchantId,
              name: friendData.name || '商家',
              avatar: resolveAssetUrl(friendData.imgUrl || friendData.avatar) || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'
            }
            if (this.chatKeyId) {
              this.loadChatMessages()
              this.startMessagePolling()
            }
          } else {
            this.$message.error(res.data.msg || '获取商家信息失败')
          }
        })
        .catch(err => {
          console.error('获取商家信息失败', err)
          this.$message.error('网络错误，获取商家信息失败')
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
      const userDO = auth.getUser()
      const userId = userDO ? userDO.userId : 0
      
      const messageData = {
        keyId: this.chatKeyId,
        content: this.chatInputMessage,
        createBy: userId,
        friendId: this.merchantId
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
    },

    handleClose() {
      this.dialogVisible = false
      this.chatMessages = []
      this.chatInputMessage = ''
      this.chatKeyId = null
      this.stopMessagePolling()
    },

    startMessagePolling() {
      this.stopMessagePolling()
      if (this.chatKeyId) {
        this.messageTimer = setInterval(() => {
          this.loadChatMessages()
        }, 5000)
      }
    },

    stopMessagePolling() {
      if (this.messageTimer) {
        clearInterval(this.messageTimer)
        this.messageTimer = null
      }
    }
  }
}
</script>

<style scoped>
.chat-dialog >>> .el-dialog__header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px 24px;
  margin: 0;
}

.chat-dialog >>> .el-dialog__title {
  color: white;
  font-size: 18px;
  font-weight: 600;
}

.chat-dialog >>> .el-dialog__headerbtn .el-dialog__close {
  color: white;
}

.chat-container {
  display: flex;
  flex-direction: column;
  height: 500px;
}

.chat-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #f1f5f9 100%);
  border-bottom: 1px solid #e8e8e8;
}

.chat-user-info {
  flex: 1;
}

.chat-user-name {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 2px;
}

.chat-user-status {
  font-size: 12px;
  color: #67c23a;
}

.report-link {
  color: #f56c6c;
  flex-shrink: 0;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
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
  max-width: 60%;
  display: flex;
  flex-direction: column;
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
  padding: 20px;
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
