<template>
  <div class="product-audit">
    <div class="page-header">
      <h2 class="page-title">商品审核</h2>
      <p class="page-desc">对待审商品进行通过或驳回，结果将通知商家</p>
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
          <el-select v-model="searchForm.typeId" placeholder="全部类型" clearable>
            <el-option v-for="type in types" :key="type.id" :label="type.name" :value="type.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="审核状态">
          <el-select v-model="searchForm.auditState" placeholder="全部" clearable style="width: 140px">
            <el-option label="待审核" value="0"></el-option>
            <el-option label="已通过" value="1"></el-option>
            <el-option label="已驳回" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="上架状态">
          <el-select v-model="searchForm.state" placeholder="全部" clearable style="width: 120px">
            <el-option label="草稿" value="0"></el-option>
            <el-option label="已上线" value="1"></el-option>
            <el-option label="已下线" value="2"></el-option>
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
        <el-table-column label="商品信息" width="320">
          <template slot-scope="scope">
            <div class="product-info-cell">
              <el-image :src="resolveImg(scope.row.imgUrl)" class="product-img" :preview-src-list="[resolveImg(scope.row.imgUrl)]">
                <div slot="error" class="image-slot">
                  <i class="el-icon-picture-outline"></i>
                </div>
              </el-image>
              <div class="product-detail">
                <div class="product-name">{{ scope.row.name }}</div>
                <div class="product-type">{{ scope.row.typeName || '—' }}</div>
                <div class="product-seller">商家：{{ scope.row.createName || '—' }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="价格" width="130">
          <template slot-scope="scope">
            <span class="price">¥{{ scope.row.price }}</span>
            <span v-if="scope.row.oldPrice" class="original-price">¥{{ scope.row.oldPrice }}</span>
          </template>
        </el-table-column>
        <el-table-column label="上架状态" width="100" align="center">
          <template slot-scope="scope">
            <el-tag size="small" :type="shelfTagType(scope.row.state)">{{ shelfText(scope.row.state) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="审核状态" width="100" align="center">
          <template slot-scope="scope">
            <el-tag size="small" :type="auditTagType(scope.row.auditState)">{{ auditText(scope.row.auditState) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="审核说明" min-width="160" show-overflow-tooltip>
          <template slot-scope="scope">
            {{ scope.row.auditRemark || '—' }}
          </template>
        </el-table-column>
        <el-table-column label="审核时间" width="170" prop="auditTimeStr">
          <template slot-scope="scope">
            {{ scope.row.auditTimeStr || scope.row.createTimeStr || '—' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right" align="center">
          <template slot-scope="scope">
            <el-button type="text" size="small" icon="el-icon-view" @click="handleView(scope.row.id)">查看</el-button>
            <template v-if="isPending(scope.row)">
              <el-button type="text" size="small" style="color: #67c23a" @click="handleApprove(scope.row)">通过</el-button>
              <el-button type="text" size="small" style="color: #f56c6c" @click="openRejectDialog(scope.row)">驳回</el-button>
            </template>
            <el-button
              v-if="scope.row.auditState === '1' && scope.row.state === '1'"
              type="text"
              size="small"
              @click="handleOffline(scope.row)"
            >强制下架</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          background
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.page"
          :page-sizes="[10, 20, 50]"
          :page-size="pagination.limit"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
        ></el-pagination>
      </div>

      <el-empty v-if="tableData.length === 0 && !loading" description="暂无待审核商品"></el-empty>
    </el-card>

    <el-dialog title="驳回商品" :visible.sync="rejectDialogVisible" width="480px" :close-on-click-modal="false">
      <p class="reject-product-name">商品：{{ rejectTarget ? rejectTarget.name : '' }}</p>
      <el-form ref="rejectForm" :model="rejectForm" :rules="rejectRules" label-width="88px">
        <el-form-item label="驳回原因" prop="auditRemark">
          <el-input
            v-model="rejectForm.auditRemark"
            type="textarea"
            :rows="4"
            maxlength="200"
            show-word-limit
            placeholder="请填写驳回原因，商家可在消息中心查看"
          ></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="rejectDialogVisible = false">取消</el-button>
        <el-button type="danger" :loading="submitting" @click="submitReject">确认驳回</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import productAuditApi from '@/api/productAudit'
import typeApi from '@/api/types'
import { resolveAssetUrl } from '@/utils/url'

export default {
  name: 'ProductAudit',
  data() {
    return {
      types: [],
      searchForm: {
        name: '',
        typeId: '',
        auditState: '0',
        state: ''
      },
      loading: false,
      submitting: false,
      tableData: [],
      pagination: {
        page: 1,
        limit: 10,
        total: 0
      },
      rejectDialogVisible: false,
      rejectTarget: null,
      rejectForm: {
        auditRemark: ''
      },
      rejectRules: {
        auditRemark: [
          { required: true, message: '请填写驳回原因', trigger: 'blur' },
          { min: 2, message: '至少 2 个字', trigger: 'blur' }
        ]
      }
    }
  },
  created() {
    this.loadData()
    this.loadTypes()
  },
  methods: {
    resolveImg(url) {
      return resolveAssetUrl(url)
    },
    isPending(row) {
      const s = row.auditState
      return s === '0' || s === 0 || s === null || s === undefined || s === ''
    },
    shelfText(state) {
      const map = { 0: '草稿', 1: '已上线', 2: '已下线', 3: '已售', 4: '退货' }
      return map[String(state)] || '未知'
    },
    shelfTagType(state) {
      const map = { 0: 'info', 1: 'success', 2: 'warning', 3: 'danger' }
      return map[String(state)] || 'info'
    },
    auditText(auditState) {
      const map = { 0: '待审核', 1: '已通过', 2: '已驳回' }
      const key = auditState === null || auditState === undefined || auditState === '' ? '0' : String(auditState)
      return map[key] || '待审核'
    },
    auditTagType(auditState) {
      const map = { 0: 'warning', 1: 'success', 2: 'danger' }
      const key = auditState === null || auditState === undefined || auditState === '' ? '0' : String(auditState)
      return map[key] || 'warning'
    },
    loadData() {
      this.loading = true
      const params = {
        page: this.pagination.page,
        limit: this.pagination.limit,
        name: this.searchForm.name || undefined,
        typeId: this.searchForm.typeId || undefined,
        state: this.searchForm.state || undefined
      }
      if (this.searchForm.auditState !== '' && this.searchForm.auditState != null) {
        params.auditState = this.searchForm.auditState
      }

      productAuditApi
        .getProductAuditList(params)
        .then(res => {
          if (res.data.code === 0) {
            this.tableData = res.data.data || []
            this.pagination.total = res.data.total || 0
          } else {
            this.$message.error(res.data.msg || '加载失败')
          }
        })
        .catch(err => {
          console.error('加载审核列表失败', err)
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
        console.error('加载类型失败', err)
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
        auditState: '0',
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
    handleView(id) {
      this.$router.push(`/mine/products/view/${id}`)
    },
    handleApprove(row) {
      this.$confirm(`确定通过「${row.name}」并上架吗？`, '审核通过', {
        confirmButtonText: '通过',
        cancelButtonText: '取消',
        type: 'success'
      })
        .then(() => {
          this.submitting = true
          return productAuditApi.updateProductAudit({
            id: row.id,
            name: row.name,
            state: '1',
            auditState: '1',
            auditRemark: ''
          })
        })
        .then(res => {
          if (res && res.data.code === 0) {
            this.$message.success('已通过，商品已上架')
            this.loadData()
          } else if (res) {
            this.$message.error(res.data.msg || '操作失败')
          }
        })
        .catch(err => {
          if (err !== 'cancel') {
            console.error('审核通过失败', err)
            this.$message.error('操作失败')
          }
        })
        .finally(() => {
          this.submitting = false
        })
    },
    openRejectDialog(row) {
      this.rejectTarget = row
      this.rejectForm.auditRemark = ''
      this.rejectDialogVisible = true
      this.$nextTick(() => {
        if (this.$refs.rejectForm) this.$refs.rejectForm.clearValidate()
      })
    },
    submitReject() {
      this.$refs.rejectForm.validate(valid => {
        if (!valid || !this.rejectTarget) return
        this.submitting = true
        productAuditApi
          .updateProductAudit({
            id: this.rejectTarget.id,
            name: this.rejectTarget.name,
            state: '2',
            auditState: '2',
            auditRemark: this.rejectForm.auditRemark.trim()
          })
          .then(res => {
            if (res.data.code === 0) {
              this.$message.success('已驳回，已通知商家')
              this.rejectDialogVisible = false
              this.loadData()
            } else {
              this.$message.error(res.data.msg || '驳回失败')
            }
          })
          .catch(err => {
            console.error('驳回失败', err)
            this.$message.error('网络错误，操作失败')
          })
          .finally(() => {
            this.submitting = false
          })
      })
    },
    handleOffline(row) {
      this.$confirm(`确定将「${row.name}」强制下架吗？`, '提示', {
        type: 'warning'
      })
        .then(() => {
          return productAuditApi.updateProductAudit({
            id: row.id,
            state: '2',
            auditState: '1'
          })
        })
        .then(res => {
          if (res && res.data.code === 0) {
            this.$message.success('已下架')
            this.loadData()
          }
        })
        .catch(() => {})
    }
  }
}
</script>

<style scoped>
.product-audit {
  padding: 24px;
}

.page-header {
  margin-bottom: 20px;
}

.page-title {
  margin: 0 0 8px;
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

.page-desc {
  margin: 0 0 0 16px;
  font-size: 14px;
  color: #909399;
}

.search-card {
  margin-bottom: 20px;
  border-radius: 12px;
}

.table-card {
  border-radius: 12px;
}

.product-info-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-img {
  width: 64px;
  height: 64px;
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
  font-size: 24px;
}

.product-name {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.product-type,
.product-seller {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.price {
  font-size: 16px;
  font-weight: 700;
  color: #f5576c;
}

.original-price {
  display: block;
  font-size: 12px;
  color: #c0c4cc;
  text-decoration: line-through;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.reject-product-name {
  margin: 0 0 16px;
  font-weight: 600;
  color: #303133;
}
</style>
