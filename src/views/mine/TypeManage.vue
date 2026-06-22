<template>
  <div class="type-manage">
    <div class="page-header">
      <h2 class="page-title">类型管理</h2>
      <el-button type="primary" icon="el-icon-plus" @click="handleAdd">新增类型</el-button>
    </div>

    <el-card class="search-card" shadow="never">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="类型名称">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入类型名称"
            clearable
            @keyup.enter.native="handleSearch"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">搜索</el-button>
          <el-button icon="el-icon-refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card" shadow="never">
      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column label="ID" width="80" prop="id" align="center"></el-table-column>
        <el-table-column label="类型名称" min-width="200" prop="name"></el-table-column>
        <el-table-column label="类型备注" min-width="300" show-overflow-tooltip prop="remark"></el-table-column>
        <el-table-column label="创建时间" width="180" prop="createTimeStr"></el-table-column>
        <el-table-column label="操作" fixed="right" align="center">
          <template slot-scope="scope">
            <el-button type="text" size="small" icon="el-icon-edit" @click="handleEdit(scope.row.id)">编辑</el-button>
            <el-button type="text" size="small" icon="el-icon-delete" style="color: #f56c6c;" @click="handleDelete(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.page"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pagination.limit"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
        ></el-pagination>
      </div>

      <el-empty v-if="tableData.length === 0 && !loading" description="暂无类型数据"></el-empty>
    </el-card>
  </div>
</template>

<script>
import typeApi from '@/api/types'
import auth from "@/utils/auth";

export default {
  name: 'TypeManage',
  data() {
    return {
      searchForm: {
        name: ''
      },
      loading: false,
      tableData: [],
      pagination: {
        page:1,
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

      const userDO = auth.getUser()
      const userId = userDO ? userDO.userId : 0
      const params = {
        createBy: userId,
        page: this.pagination.page,
        limit: this.pagination.limit,
        name: this.searchForm.name
      }

      typeApi.getTypeList(params)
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
        name: ''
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

    handleAdd() {
      this.$router.push('/mine/types/edit')
    },

    handleEdit(id) {
      this.$router.push(`/mine/types/edit/${id}`)
    },

    handleDelete(id) {
      this.$confirm('确定要删除该类型吗？删除后不可恢复！', '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        typeApi.deleteType(id)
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
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.type-manage {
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

.pagination-wrapper >>> .el-pagination.is-background .el-pager li:not(.disabled).active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
</style>

