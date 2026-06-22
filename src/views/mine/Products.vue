<template>
  <div class="my-products">
    <div class="page-header">
      <h2 class="page-title">我的商品</h2>
      <el-button type="primary" icon="el-icon-plus" @click="handleAdd">新增商品</el-button>
    </div>

    <el-card class="search-card" shadow="never">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="商品名称">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入商品名称"
            clearable
            @keyup.enter.native="handleSearch"
          ></el-input>
        </el-form-item>
        <el-form-item label="商品类型">
          <el-select v-model="searchForm.typeId" placeholder="请选择类型" clearable>
            <el-option v-for="type in types" :key="type.id" :label="type.name" :value="type.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.state" placeholder="请选择状态" clearable>
            <el-option label="草稿" value="0"></el-option>
            <el-option label="上线" value="1"></el-option>
            <el-option label="线下" value="2"></el-option>
            <el-option label="售卖" value="3"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">搜索</el-button>
          <el-button icon="el-icon-refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card" shadow="never">
      <el-table :data="tableData" style="width: 100%" v-loading="loading">
         <el-table-column label="商品信息" width="350">
           <template slot-scope="scope">
             <div class="product-info-cell">
               <el-image :src="scope.row.imgUrl" class="product-img" :preview-src-list="[scope.row.imgUrl]">
                 <div slot="error" class="image-slot">
                   <i class="el-icon-picture-outline"></i>
                 </div>
               </el-image>
               <div class="product-detail">
                 <div class="product-name">{{ scope.row.name }}</div>
                 <div class="product-type">{{ scope.row.typeName }}</div>
               </div>
             </div>
           </template>
         </el-table-column>
         <el-table-column label="价格" width="150">
           <template slot-scope="scope">
             <div class="price-wrapper">
               <span class="price">¥{{ scope.row.price }}</span>
               <span class="original-price" v-if="scope.row.oldPrice">¥{{ scope.row.oldPrice }}</span>
             </div>
           </template>
         </el-table-column>
        <el-table-column label="备注" min-width="200" show-overflow-tooltip>
          <template slot-scope="scope">
            {{ scope.row.remark }}
          </template>
        </el-table-column>
         <el-table-column label="上架状态" width="100" align="center">
           <template slot-scope="scope">
             <el-tag v-if="scope.row.state === '0'" type="info">草稿</el-tag>
             <el-tag v-else-if="scope.row.state === '1'" type="success">上线</el-tag>
             <el-tag v-else-if="scope.row.state === '2'" type="warning">线下</el-tag>
             <el-tag v-else-if="scope.row.state === '3'" type="danger">售卖</el-tag>
             <el-tag v-else-if="scope.row.state === '4'" type="info">以退货</el-tag>
             <el-tag v-else type="info">未知</el-tag>
           </template>
         </el-table-column>
         <el-table-column label="审核" width="100" align="center">
           <template slot-scope="scope">
             <el-tag v-if="scope.row.auditState === '0'" type="warning" size="small">待审</el-tag>
             <el-tag v-else-if="scope.row.auditState === '1'" type="success" size="small">通过</el-tag>
             <el-tag v-else-if="scope.row.auditState === '2'" type="danger" size="small">驳回</el-tag>
             <span v-else class="audit-muted">—</span>
           </template>
         </el-table-column>
        <el-table-column label="创建时间" width="180" prop="createTimeStr"></el-table-column>
        <el-table-column label="操作" width="320" fixed="right" align="center">
          <template slot-scope="scope">
            <el-button type="text" size="small" icon="el-icon-view" @click="handleView(scope.row.id)">查看</el-button>
            <el-button
              v-if="canEdit(scope.row)"
              type="text"
              size="small"
              icon="el-icon-edit"
              @click="handleEdit(scope.row.id)"
            >编辑</el-button>
            <el-button
              v-if="canSubmitAudit(scope.row)"
              type="text"
              size="small"
              icon="el-icon-s-promotion"
              @click="submitAudit(scope.row)"
            >
              {{ isAuditRejected(scope.row) ? '重新提交' : '申请上架' }}
            </el-button>
            <el-tag v-if="isAuditPending(scope.row)" type="warning" size="small">审核中</el-tag>
            <el-button
              v-if="canGoOnline(scope.row)"
              type="text"
              size="small"
              icon="el-icon-download"
              @click="upState(scope.row, '1')"
            >上线</el-button>
            <el-button
              v-if="canGoOffline(scope.row)"
              type="text"
              size="small"
              icon="el-icon-upload2"
              @click="upState(scope.row, '2')"
            >下线</el-button>
            <el-button
              v-if="canDelete(scope.row)"
              type="text"
              size="small"
              icon="el-icon-delete"
              style="color: #f56c6c;"
              @click="handleDelete(scope.row.id)"
            >删除</el-button>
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

      <el-empty v-if="tableData.length === 0 && !loading" description="暂无商品数据"></el-empty>
    </el-card>
  </div>
</template>

<script>
import productApi from '@/api/products'
import auth from "@/utils/auth";
import typeApi from "@/api/types";

export default {
  name: 'MyProducts',
  data() {
    return {
      types: [],
      searchForm: {
        name: '',
        typeId: '',
        state: ''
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
    this.loadTypes()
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
        name: this.searchForm.name,
        typeId: this.searchForm.typeId,
        state: this.searchForm.state
      }

      console.log('请求参数:', params)

      productApi.getProductsList(params)
        .then(res => {
          console.log('=== res.data ===', res.data)
          
          if (res.data.code === 0) {
            this.tableData = res.data.data || []
            this.pagination.total = res.data.total || 0
            console.log('加载成功，数据:', this.tableData)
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
    async loadTypes() {
      try {
        const res = await typeApi.getAllTypes()
        if (res.data.code === 0) {
          this.types = res.data.data || []
        }
      } catch (err) {
        console.error('加载商品类型失败', err)
      }
    },
    handleSearch() {
      this.pagination.page = 1
      this.loadData()
    },

    handleReset() {
      this.searchForm = {
        name: '',
        typeId: '',
        state: ''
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
      this.$router.push('/mine/products/edit')
    },

    handleView(id) {
      this.$router.push(`/mine/products/view/${id}`)
    },

    handleEdit(id) {
      this.$router.push(`/mine/products/edit/${id}`)
    },

    isAuditApproved(row) {
      return String(row.auditState) === '1'
    },
    isAuditPending(row) {
      const s = row.auditState
      return s === '0' || s === 0
    },
    isAuditRejected(row) {
      return String(row.auditState) === '2'
    },
    /** 未通过审核前只能提交审核，不能自行上下架 */
    canSubmitAudit(row) {
      if (row.state === '3') return false
      if (this.isAuditPending(row) || this.isAuditApproved(row)) return false
      return true
    },
    canGoOnline(row) {
      return this.isAuditApproved(row) && row.state !== '1' && row.state !== '3'
    },
    canGoOffline(row) {
      return this.isAuditApproved(row) && row.state === '1'
    },
    canEdit(row) {
      if (this.isAuditPending(row)) return false
      return row.state === '0' || row.state === '2'
    },
    canDelete(row) {
      if (this.isAuditPending(row)) return false
      return row.state === '0' || row.state === '2'
    },

    submitAudit(row) {
      this.$confirm('提交后需管理员审核，通过后方可上架展示', '申请上架', {
        confirmButtonText: '提交审核',
        cancelButtonText: '取消',
        type: 'info'
      }).then(() => {
        const updateData = {
          id: row.id,
          state: '2',
          auditState: '0',
          auditRemark: ''
        }
        productApi.updateProduct(updateData)
          .then(res => {
            if (res.data.code === 0) {
              this.$message.success('已提交审核，请等待管理员处理')
              this.loadData()
            } else {
              this.$message.error(res.data.msg || '提交失败')
            }
          })
          .catch(err => {
            console.error('提交审核失败', err)
            this.$message.error('网络错误，操作失败')
          })
      }).catch(() => {})
    },

    upState(row, state) {
      if (state === '1' && !this.canGoOnline(row)) {
        this.$message.warning('请先通过管理员审核后再上架')
        return
      }
      if (state === '2' && !this.canGoOffline(row)) {
        this.$message.warning('当前商品不可下线')
        return
      }
      let name = ''
      if (state === '1') {
        name = '上线'
      } else if (state === '2') {
        name = '下线'
      }
      this.$confirm(`确定要${name}该商品吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const updateData = {
          id: row.id,
          state,
          auditState: '1'
        }

        productApi.updateProduct(updateData)
          .then(res => {
            if (res.data.code === 0) {
                       this.$message.success(`${name}成功`)
              this.loadData()
            } else {
              this.$message.error(res.data.msg || `${name}失败`)
            }
          })
          .catch(err => {
            console.error(`${name}失败`, err)
            this.$message.error('网络错误，操作失败')
          })
      }).catch(() => {})
    },

    handleDelete(id) {
      this.$confirm('确定要删除该商品吗？删除后不可恢复！', '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        productApi.deleteProduct(id)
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
.my-products {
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

.product-info-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-img {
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

.product-detail {
  flex: 1;
  min-width: 0;
}

.product-name {
  font-size: 15px;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-type {
  font-size: 13px;
  color: #909399;
}

.price-wrapper {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.price {
  font-size: 18px;
  color: #f5576c;
  font-weight: bold;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.original-price {
  font-size: 13px;
  color: #c0c4cc;
  text-decoration: line-through;
}

.pagination-wrapper {
  margin-top: 24px;
  display: flex;
  justify-content: center;
}

.pagination-wrapper >>> .el-pagination.is-background .el-pager li:not(.disabled).active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.audit-muted {
  color: #c0c4cc;
  font-size: 12px;
}
</style>
