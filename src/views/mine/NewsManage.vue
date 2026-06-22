<template>
  <div class="news-manage">
    <div class="page-header">
      <h2 class="page-title">新闻管理</h2>
      <el-button type="primary" icon="el-icon-plus" @click="handleAdd">新增新闻</el-button>
    </div>

    <el-card class="search-card" shadow="never">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="新闻名称">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入新闻名称"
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
        <el-table-column label="新闻信息" width="350">
          <template slot-scope="scope">
            <div class="news-info-cell">
              <el-image :src="scope.row.imgUrl" class="news-img" :preview-src-list="[scope.row.imgUrl]">
                <div slot="error" class="image-slot">
                  <i class="el-icon-picture-outline"></i>
                </div>
              </el-image>
              <div class="news-detail">
                <div class="news-name">{{ scope.row.name }}</div>
              </div>
            </div>
          </template>
        </el-table-column>ß
        <el-table-column label="状态" width="100" align="center">
          <template slot-scope="scope">
            <el-tag :type="scope.row.state === '1' ? 'success' : 'info'">
              {{ scope.row.state === '1' ? '已上线' : '未上线' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="180" prop="createTimeStr"></el-table-column>
        <el-table-column label="操作" width="340" fixed="right" align="center">
          <template slot-scope="scope">
            <el-button type="text" size="small" icon="el-icon-view" @click="handleView(scope.row.id)">详情</el-button>
            <el-button type="text" size="small" icon="el-icon-edit" @click="handleEdit(scope.row.id)">编辑</el-button>
            <el-button type="text" size="small" :icon="scope.row.state === '1' ? 'el-icon-download' : 'el-icon-upload2'" @click="handleToggleStatus(scope.row)">
              {{ scope.row.state === '1' ? '下线' : '上线' }}
            </el-button>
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

      <el-empty v-if="tableData.length === 0 && !loading" description="暂无新闻数据"></el-empty>
    </el-card>
  </div>
</template>

<script>
import newsApi from '@/api/news'

export default {
  name: 'NewsManage',
  data() {
    return {
      searchForm: {
        name: ''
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

      newsApi.getNewsList(params)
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
      this.$router.push('/mine/news/edit')
    },

    handleView(id) {
      this.$router.push(`/mine/news/view/${id}`)
    },

    handleEdit(id) {
      this.$router.push(`/mine/news/edit/${id}`)
    },

    handleToggleStatus(row) {
      const newState = row.state === '1' ? '0' : '1'
      const statusText = newState === '1' ? '上线' : '下线'
      
      this.$confirm(`确定要${statusText}该新闻吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const updateData = {
          id: row.id,
          state: newState
        }
        
        newsApi.updateNews(updateData)
          .then(res => {
            if (res.data.code === 0) {
              this.$message.success(`${statusText}成功`)
              this.loadData()
            } else {
              this.$message.error(res.data.msg || `${statusText}失败`)
            }
          })
          .catch(err => {
            console.error(`${statusText}失败`, err)
            this.$message.error('网络错误，操作失败')
          })
      }).catch(() => {})
    },

    handleDelete(id) {
      if (!id) {
        this.$message.error('新闻ID无效，无法删除')
        return
      }
      this.$confirm('确定要删除该新闻吗？删除后不可恢复！', '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        newsApi.deleteNews(id)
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
            const msg = err?.response?.data?.msg || err?.message || '网络错误，删除失败'
            this.$message.error(msg)
          })
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.news-manage {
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

.news-info-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.news-img {
  width: 70px;
  height: 70px;
  object-fit: cover;
  border-radius: 8px;
  flex-shrink: 0;
}

.image-slot {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background: #f5f7fa;
  color: #c0c4cc;
  font-size: 28px;
}

.news-detail {
  flex: 1;
  min-width: 0;
}

.news-name {
  font-size: 15px;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.news-remark {
  font-size: 13px;
  color: #909399;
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
