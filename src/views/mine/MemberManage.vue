<template>
  <div class="member-manage">
    <div class="page-header">
      <h2 class="page-title">用户管理</h2>
    </div>

    <el-card class="search-card" shadow="never">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="姓名">
          <el-input v-model="searchForm.name" placeholder="请输入姓名" clearable
            @keyup.enter.native="handleSearch"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">搜索</el-button>
          <el-button icon="el-icon-refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card" shadow="never">
      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column label="ID" width="80" prop="userId" align="center"></el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
              {{ scope.row.status === 1 ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="登录账号" min-width="150" prop="username"></el-table-column>
        <el-table-column label="姓名" min-width="120" prop="name"></el-table-column>
        <el-table-column label="手机号" min-width="130" prop="mobile"></el-table-column>
        <el-table-column label="邮箱" min-width="180" show-overflow-tooltip prop="email"></el-table-column>
        <el-table-column label="操作" width="260" fixed="right" align="center">
          <template slot-scope="scope">
            <el-button type="text" size="small" icon="el-icon-view" @click="handleDetail(scope.row)">详情</el-button>
            <el-button type="text" size="small" icon="el-key" @click="handleResetPassword(scope.row)">重置密码</el-button>
            <el-button type="text" size="small" icon="el-icon-setting"
              @click="handlePermission(scope.row)">权限</el-button>
            <el-button type="text" size="small" icon="el-icon-delete" style="color: #f56c6c;"
              @click="handleDelete(scope.row.userId || scope.row.user_id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange"
          :current-page="pagination.page" :page-sizes="[10, 20, 50, 100]" :page-size="pagination.limit"
          layout="total, sizes, prev, pager, next, jumper" :total="pagination.total"></el-pagination>
      </div>

      <el-empty v-if="tableData.length === 0 && !loading" description="暂无会员数据"></el-empty>
    </el-card>

    <member-detail-dialog ref="detailDialog"></member-detail-dialog>
    <permission-dialog ref="permissionDialog" @success="loadData"></permission-dialog>
    <reset-password-dialog ref="passwordDialog"></reset-password-dialog>
  </div>
</template>

<script>
import memberApi from '@/api/members'
import MemberDetailDialog from './MemberDetailDialog.vue'
import PermissionDialog from './PermissionDialog.vue'
import ResetPasswordDialog from './ResetPasswordDialog.vue'

export default {
  name: 'MemberManage',
  components: {
    MemberDetailDialog,
    PermissionDialog,
    ResetPasswordDialog
  },
  data() {
    return {
      searchForm: {
        username: ''
      },
      loading: false,
      tableData: [],
      pagination: {
        page: 1,
        limit: 10,
        total: 0
      }
    }
  },
  created() {
    this.loadData()
  },
  methods: {
    loadData() {
      this.loading = true

      const params = {
        page: this.pagination.page,
        limit: this.pagination.limit,
        name: this.searchForm.name
      }

      memberApi.getMemberList(params)
        .then(res => {
          if (res.data.code === 0) {
            this.tableData = res.data.data || []
            this.pagination.total = res.data.total || 0
          } else {
            this.$message.error(res.data.msg || '加载失败')
          }
        })
        .catch(err => {
          console.error('加载失败', err)
          this.$message.error('网络错误，加载失败')
        })
        .finally(() => {
          this.loading = false
        })
    },

    handleSearch() {
      this.pagination.page = 1
      this.loadData()
    },

    handleReset() {
      this.searchForm = {
        username: ''
      }
      this.pagination.page = 1
      this.loadData()
    },

    handleSizeChange(val) {
      this.pagination.limit = val
      this.pagination.page = 1
      this.loadData()
    },

    handleCurrentChange(val) {
      this.pagination.page = val
      this.loadData()
    },

    handleDetail(row) {
      this.$refs.detailDialog.open(row.userId || row.user_id)
    },

    handleResetPassword(row) {
      this.$refs.passwordDialog.open(row.userId || row.user_id)
    },

    handlePermission(row) {
      this.$refs.permissionDialog.open(row.userId || row.user_id)
    },

    handleDelete(id) {
      this.$confirm('确定要删除该会员吗？删除后不可恢复！', '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        memberApi.deleteMember(id)
          .then(res => {
            if (res.data.code === 0) {
              this.$message.success('删除成功')
              if (this.tableData.length === 1 && this.pagination.page > 1) {
                this.pagination.page--
              }
              this.loadData()
            } else {
              this.$message.error(res.data.msg || '删除失败')
            }
          })
          .catch(err => {
            console.error('删除失败', err)
            this.$message.error('网络错误，删除失败')
          })
      }).catch(() => { })
    }
  }
}
</script>

<style scoped>
.member-manage {
  padding: 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-title {
  margin: 0;
  font-size: 28px;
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
  height: 28px;
  background: linear-gradient(180deg, #667eea 0%, #764ba2 100%);
  border-radius: 2px;
}

.search-card {
  margin-bottom: 24px;
  border: none;
  border-radius: 12px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.table-card {
  border: none;
  border-radius: 12px;
}

.pagination-wrapper {
  margin-top: 24px;
  display: flex;
  justify-content: center;
}

.pagination-wrapper>>>.el-pagination.is-background .el-pager li:not(.disabled).active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
</style>
