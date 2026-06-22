<template>
  <el-dialog :visible.sync="dialogVisible" title="用户详情" width="800px" :close-on-click-modal="false"
    @close="handleClose">
    <div v-loading="loading">
      <div class="member-detail" v-if="memberInfo">
        <div class="avatar-section">
          <el-avatar :size="120" :src="getImageUrl(memberInfo.imgUrl || memberInfo.img_url)"></el-avatar>
          <div class="username">{{ memberInfo.username || '-' }}</div>
        </div>

        <el-divider></el-divider>

        <el-descriptions :column="2" border>
          <el-descriptions-item label="用户ID">{{ memberInfo.userId || memberInfo.user_id || '-' }}</el-descriptions-item>
          <el-descriptions-item label="用户名">{{ memberInfo.username || '-' }}</el-descriptions-item>
          <el-descriptions-item label="姓名">{{ memberInfo.name || '-' }}</el-descriptions-item>
          <el-descriptions-item label="邮箱">{{ memberInfo.email || '-' }}</el-descriptions-item>
          <el-descriptions-item label="手机号">{{ memberInfo.mobile || '-' }}</el-descriptions-item>
          <el-descriptions-item label="年龄">{{ memberInfo.age || '-' }}</el-descriptions-item>
          <el-descriptions-item label="身份证号" :span="2">{{ memberInfo.carNo || memberInfo.car_no || '-'
            }}</el-descriptions-item>
          <el-descriptions-item label="现居住地" :span="2">{{ memberInfo.liveAddress || memberInfo.live_address || '-'
            }}</el-descriptions-item>
          <el-descriptions-item label="账户状态">
            <el-tag :type="memberInfo.status === 1 ? 'success' : 'danger'">
              {{ memberInfo.status === 1 ? '正常' : '禁用' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ memberInfo.createTimeStr || '-' }}</el-descriptions-item>
        </el-descriptions>

        <div v-if="memberInfo.remark" class="remark-section">
          <div class="remark-title">备注：</div>
          <div class="remark-content">{{ memberInfo.remark }}</div>
        </div>

        <div v-if="memberInfo.content" class="content-section">
          <div class="content-title">用户简介：</div>
          <div class="content-content" v-html="$sanitizeHtml(memberInfo.content)"></div>
        </div>
      </div>
      <el-empty v-else-if="!loading" description="暂无数据"></el-empty>
    </div>

    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">关闭</el-button>
    </div>
  </el-dialog>
</template>

<script>
import membersApi from '@/api/members'

export default {
  name: 'MemberDetailDialog',
  data() {
    return {
      dialogVisible: false,
      loading: false,
      memberInfo: null
    }
  },
  methods: {
    open(userId) {
      console.log('打开用户详情对话框，userId:', userId)
      if (!userId) {
        this.$message.error('用户ID不能为空')
        return
      }
      this.dialogVisible = true
      this.loadMemberDetail(userId)
    },

    loadMemberDetail(userId) {
      console.log('开始加载用户详情，userId:', userId)
      this.loading = true
      this.memberInfo = null

      membersApi.getMemberById(userId)
        .then(res => {
          console.log('获取用户详情响应:', res)
          if (res.data.code === 0) {
            this.memberInfo = res.data.data
            console.log('用户信息:', this.memberInfo)
          } else {
            this.$message.error(res.data.msg || '获取详情失败')
          }
        })
        .catch(err => {
          console.error('获取详情失败', err)
          this.$message.error('网络错误，获取详情失败')
        })
        .finally(() => {
          this.loading = false
        })
    },

    getImageUrl(url) {
      if (!url) return 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534b55b7ab.jpeg'
      if (url.startsWith('http')) return url
      return `${import.meta.env.VITE_ASSET_BASE_URL || ''}${url}`
    },

    handleClose() {
      this.dialogVisible = false
      this.memberInfo = null
    }
  }
}
</script>

<style scoped>
.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 0;
}

.username {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-top: 12px;
}

.remark-section,
.content-section {
  margin-top: 24px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.remark-title,
.content-title {
  font-size: 14px;
  font-weight: 600;
  color: #606266;
  margin-bottom: 8px;
}

.remark-content {
  font-size: 14px;
  color: #333;
  line-height: 1.6;
  white-space: pre-wrap;
}

.content-content {
  font-size: 14px;
  color: #333;
  line-height: 1.8;
}

.content-content>>>img {
  max-width: 100%;
  height: auto;
}

.content-content>>>table {
  width: 100%;
  border-collapse: collapse;
}

.content-content>>>table td,
.content-content>>>table th {
  border: 1px solid #dcdfe6;
  padding: 8px;
}

.dialog-footer {
  text-align: center;
}
</style>
