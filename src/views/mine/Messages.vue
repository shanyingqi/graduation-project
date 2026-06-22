<template>
  <div class="my-messages">
    <div class="page-header">
      <h2 class="page-title">消息中心</h2>
      <div class="header-actions">
        <span class="page-count">共 {{ total }} 条</span>
        <el-badge v-if="unreadCount > 0" :value="unreadCount" class="unread-badge">
          <span class="unread-label">未读</span>
        </el-badge>
        <el-button
          v-if="unreadCount > 0"
          type="text"
          size="small"
          @click.stop="markAllRead"
        >全部已读</el-button>
      </div>
    </div>

    <el-tabs v-model="activeTab" @tab-click="onTabChange">
      <el-tab-pane label="全部" name="all"></el-tab-pane>
      <el-tab-pane label="咨询" name="consultation"></el-tab-pane>
      <el-tab-pane label="订单" name="order"></el-tab-pane>
      <el-tab-pane label="审核" name="audit"></el-tab-pane>
    </el-tabs>

    <div class="table-card" v-loading="loading">
      <div
        v-for="item in messages"
        :key="item.id"
        class="message-item"
        :class="{ unread: !item.read }"
        @click="handleItemClick(item)"
      >
        <div class="message-icon" :class="'type-' + item.type">
          <i :class="iconClass(item.type)"></i>
        </div>
        <div class="message-body">
          <div class="message-title">
            <el-tag size="mini" :type="tagType(item.type)" effect="plain">{{ typeLabel(item.type) }}</el-tag>
            <span v-if="!item.read" class="dot-unread"></span>
            <span>{{ item.title }}</span>
          </div>
          <p class="message-summary">{{ item.summary }}</p>
          <span class="message-time">{{ item.createTimeStr || '—' }}</span>
        </div>
        <i class="el-icon-arrow-right message-arrow"></i>
      </div>

      <el-empty v-if="!loading && messages.length === 0" description="暂无消息"></el-empty>

      <div class="pagination-wrapper" v-if="total > pagination.limit">
        <el-pagination
          background
          layout="prev, pager, next"
          :current-page="pagination.page"
          :page-size="pagination.limit"
          :total="total"
          @current-change="handlePageChange"
        ></el-pagination>
      </div>
    </div>

    <chat-dialog ref="chatDialog"></chat-dialog>
  </div>
</template>

<script>
import messagesApi from '@/api/messages'
import auth from '@/utils/auth'
import { getLocalReadIds, saveLocalReadId, saveLocalReadIds } from '@/utils/messageRead'
import ChatDialog from '@/components/ChatDialog.vue'

export default {
  name: 'MyMessages',
  components: { ChatDialog },
  data() {
    return {
      loading: false,
      activeTab: 'all',
      messages: [],
      total: 0,
      pagination: {
        page: 1,
        limit: 20
      }
    }
  },
  computed: {
    unreadCount() {
      return this.messages.filter(m => !m.read).length
    }
  },
  created() {
    if (!auth.isAuthenticated()) {
      this.$message.warning('请先登录')
      this.$router.push('/login')
      return
    }
    this.loadMessages()
  },
  methods: {
    iconClass(type) {
      const map = {
        consultation: 'el-icon-chat-dot-round',
        order: 'el-icon-s-order',
        audit: 'el-icon-s-check'
      }
      return map[type] || 'el-icon-bell'
    },
    typeLabel(type) {
      const map = { consultation: '咨询', order: '订单', audit: '审核' }
      return map[type] || '消息'
    },
    tagType(type) {
      const map = { consultation: 'primary', order: 'warning', audit: 'success' }
      return map[type] || 'info'
    },

    onTabChange() {
      this.pagination.page = 1
      this.loadMessages()
    },

    loadMessages() {
      this.loading = true
      const user = auth.getUser()
      const userId = user ? user.userId : 0
      const params = {
        createBy: userId,
        page: this.pagination.page,
        limit: this.pagination.limit
      }
      if (this.activeTab !== 'all') {
        params.type = this.activeTab
      }

      messagesApi
        .getMessageList(params)
        .then(res => {
          if (res.data.code === 0) {
            const localRead = getLocalReadIds(userId)
            this.messages = (res.data.data || []).map(row => {
              const serverRead = row.read === true || row.read === 1
              const id = row.id
              return {
                id,
                type: row.type,
                title: row.title,
                summary: row.summary,
                createTimeStr: row.createTimeStr,
                createTimes: row.createTimes,
                read: serverRead || localRead.has(String(id)),
                linkType: row.linkType,
                linkId: row.linkId
              }
            })
            this.total = res.data.count ?? res.data.total ?? this.messages.length
          } else {
            this.$message.error(res.data.msg || '加载消息失败')
          }
        })
        .catch(err => {
          console.error('加载消息失败', err)
          this.$message.error('网络错误，加载失败')
        })
        .finally(() => {
          this.loading = false
          this.$root.$emit('message-unread-changed')
        })
    },

    handlePageChange(page) {
      this.pagination.page = page
      this.loadMessages()
    },

    markAllRead() {
      const user = auth.getUser()
      const userId = user ? user.userId : 0
      const allIds = this.messages.map(m => m.id)
      messagesApi
        .markAllRead(userId)
        .then(res => {
          if (res.data.code === 0) {
            saveLocalReadIds(userId, allIds)
            this.messages.forEach(m => {
              m.read = true
            })
            this.$message.success('已全部标为已读')
            this.$root.$emit('message-unread-changed')
          } else {
            this.$message.error(res.data.msg || '操作失败')
          }
        })
        .catch(() => {
          this.$message.error('操作失败')
        })
    },

    markItemRead(item) {
      if (item.read) return
      const user = auth.getUser()
      const userId = user ? user.userId : 0
      item.read = true
      saveLocalReadId(userId, item.id)
      this.$root.$emit('message-unread-changed')
      messagesApi
        .markRead(item.id, userId)
        .then(res => {
          if (res.data.code !== 0) {
            this.$message.warning(res.data.msg || '同步已读失败，请刷新后重试')
          }
        })
        .catch(err => {
          console.error('标记已读失败', err)
          if (String(item.id).startsWith('legacy-')) {
            this.$message.warning('请重启后端服务后已读状态可持久化到数据库')
          }
        })
    },

    handleItemClick(item) {
      this.markItemRead(item)

      const linkType = item.linkType
      const linkId = item.linkId

      if (linkType === 'chat' || item.type === 'consultation') {
        const friendId = linkId || item.linkId
        if (friendId) {
          this.$refs.chatDialog.open(friendId)
        }
        return
      }
      if (linkType === 'order' && linkId) {
        this.$router.push(`/mine/orders/${linkId}`)
        return
      }
      if (linkType === 'product' && linkId) {
        this.$router.push(`/mine/products/view/${linkId}`)
        return
      }
      if (item.type === 'order' && linkId) {
        this.$router.push(`/mine/orders/${linkId}`)
      }
    }
  }
}
</script>

<style scoped>
.my-messages {
  padding: 30px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #1a1a2e;
  padding-left: 16px;
  position: relative;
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

.page-count {
  font-size: 14px;
  color: #909399;
  background: #f5f7fa;
  padding: 6px 16px;
  border-radius: 20px;
}

.unread-label {
  font-size: 13px;
  color: #f56c6c;
}

.table-card {
  background: white;
  border-radius: 12px;
  padding: 8px 16px 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
  min-height: 200px;
}

.message-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 8px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background 0.2s;
}

.message-item.unread {
  background: #fafbff;
}

.message-item:last-child {
  border-bottom: none;
}

.message-item:hover {
  background: #f0f3ff;
}

.message-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 20px;
  color: white;
}

.type-consultation {
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.type-order {
  background: linear-gradient(135deg, #f093fb, #f5576c);
}

.type-audit {
  background: linear-gradient(135deg, #43e97b, #38f9d7);
}

.message-body {
  flex: 1;
  min-width: 0;
}

.message-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 6px;
}

.message-item.unread .message-title span:last-child {
  color: #1a1a2e;
}

.dot-unread {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #f56c6c;
  flex-shrink: 0;
}

.message-summary {
  margin: 0 0 4px;
  font-size: 13px;
  color: #909399;
  line-height: 1.5;
}

.message-time {
  font-size: 12px;
  color: #c0c4cc;
}

.message-arrow {
  color: #dcdfe6;
  font-size: 16px;
}

.pagination-wrapper {
  margin-top: 16px;
  display: flex;
  justify-content: center;
}
</style>
