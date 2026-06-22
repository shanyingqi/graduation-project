<template>
  <div class="my-consultations">
    <div class="page-header">
      <h2 class="page-title">咨询记录</h2>
      <span class="page-count">共 {{ total }} 条记录</span>
    </div>
    
    <div class="table-card" v-loading="loading">
      <el-table :data="consultations" style="width: 100%" class="consultations-table">
        <el-table-column label="咨询人名称" min-width="200" prop="createName"></el-table-column>
        <el-table-column label="咨询时间" width="180" prop="createTime"></el-table-column>
        <el-table-column label="操作" width="120" fixed="right" align="center">
          <template slot-scope="scope">
            <el-button type="primary" size="small" icon="el-icon-chat-dot-round" @click="handleReply(scope.row)">
              回复
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination-wrapper" v-if="consultations.length > 0">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.page"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pagination.limit"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
        ></el-pagination>
      </div>
      
      <el-empty v-if="consultations.length === 0 && !loading" description="暂无咨询记录"></el-empty>
    </div>

    <chat-dialog ref="chatDialog"></chat-dialog>
  </div>
</template>

<script>
import consultationsApi from '@/api/consultations'
import auth from '@/utils/auth'
import ChatDialog from '@/components/ChatDialog.vue'

export default {
  name: 'MyConsultations',
  components: {
    ChatDialog
  },
  data() {
    return {
      loading: false,
      consultations: [],
      total: 0,
      pagination: {
        page: 1,
        limit: 10
      }
    }
  },
  created() {
    if (!auth.isAuthenticated()) {
      this.$message.warning('请先登录')
      this.$router.push('/login')
      return
    }
    this.loadConsultations()
  },
  methods: {
    loadConsultations() {
      this.loading = true
      const userDO = auth.getUser()
      const userId = userDO ? userDO.userId : 0
      
      const params = {
        createBy: userId,
        deleted: 0,
        page: this.pagination.page,
        limit: this.pagination.limit
      }

      consultationsApi.getFriendList(params)
        .then(res => {
          if (res.data.code === 0) {
            this.consultations = res.data.data || []
            this.total = res.data.total || 0
          } else {
            this.$message.error(res.data.msg || '加载咨询记录失败')
          }
        })
        .catch(err => {
          console.error('加载咨询记录失败', err)
          this.$message.error('网络错误，加载失败')
        })
        .finally(() => {
          this.loading = false
        })
    },

    handleSizeChange(val) {
      this.pagination.limit = val
      this.pagination.page = 1
      this.loadConsultations()
    },

    handleCurrentChange(val) {
      this.pagination.page = val
      this.loadConsultations()
    },

    handleReply(row) {
      if (!auth.isAuthenticated()) {
        this.$message.warning('请先登录')
        this.$router.push('/login')
        return
      }
      const friendId = row.friendId
      if (friendId) {
        this.$refs.chatDialog.open(friendId)
      } else {
        this.$message.error('无法获取对方用户ID')
      }
    }
  }
}
</script>

<style scoped>
.my-consultations {
  padding: 30px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #1a1a2e;
  position: relative;
  padding-left: 16px;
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

.table-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
}

.consultations-table {
  border-radius: 8px;
  overflow: hidden;
}

.consultations-table >>> .el-table__header-wrapper {
  background: linear-gradient(135deg, #f8f9fa 0%, #f1f5f9 100%);
}

.consultations-table >>> .el-table th {
  background: transparent;
  font-weight: 600;
  color: #1a1a2e;
}

.pagination-wrapper {
  margin-top: 30px;
  display: flex;
  justify-content: center;
}

.pagination-wrapper >>> .el-pagination.is-background .el-pager li:not(.disabled).active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
</style>
