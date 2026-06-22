<template>
  <div class="my-favorites">
    <div class="page-header">
      <h2 class="page-title">我的收藏</h2>
      <span class="page-count">共 {{ pagination.total }} 件商品</span>
    </div>

    <el-card class="table-card" shadow="never">
      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column label="商品信息" min-width="400">
          <template slot-scope="scope">
            <div
              class="product-info-cell"
              :class="{ 'is-invalid': !scope.row.available, 'is-clickable': scope.row.available }"
              @click="goToProduct(scope.row)"
            >
              <div class="product-img-wrapper">
                <img :src="scope.row.createImgUrl" class="product-img">
                <el-tag v-if="!scope.row.available" type="info" size="mini" class="invalid-tag">已失效</el-tag>
              </div>
              <div class="product-detail">
                <div class="product-name">{{ scope.row.keyName || '商品已删除' }}</div>
                <div v-if="!scope.row.available" class="invalid-reason">{{ scope.row.invalidReason }}</div>
                <div v-else class="merchant-name">
                  <i class="el-icon-s-shop"></i>
                  {{ scope.row.merchantName || '—' }}
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="单价" width="150">
          <template slot-scope="scope">
            <span class="price" :class="{ 'price-muted': !scope.row.available }">
              {{ scope.row.prices != null ? `¥${scope.row.prices}` : '—' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.available" type="success" size="small">有效</el-tag>
            <el-tag v-else type="info" size="small">已失效</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="收藏时间" width="180" prop="createTimeStr"></el-table-column>
        <el-table-column label="操作" width="140" fixed="right" align="center">
          <template slot-scope="scope">
            <el-button
              type="danger"
              size="small"
              icon="el-icon-delete"
              class="action-btn delete-btn"
              @click.stop="removeFavorite(scope.row.id)"
            >
              取消收藏
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.page"
          :page-sizes="[5, 10, 20, 50]"
          :page-size="pagination.limit"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
        ></el-pagination>
      </div>

      <el-empty v-if="tableData.length === 0 && !loading" description="暂无收藏商品">
        <el-button type="primary" slot="description" @click="$router.push('/products')">
          <i class="el-icon-goods"></i>
          去逛逛
        </el-button>
      </el-empty>
    </el-card>
  </div>
</template>

<script>
import collectApi from '@/api/collects'
import auth from '@/utils/auth'

export default {
  name: 'MyFavorites',
  data() {
    return {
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
    if (!auth.isAuthenticated()) {
      this.$message.warning('请先登录')
      this.$router.push('/login')
      return
    }
    this.loadData()
  },
  methods: {
    mapCollectRow(row) {
      if (!row.keyId) {
        return { ...row, available: false, invalidReason: '商品不存在' }
      }
      if (typeof row.productAvailable === 'boolean') {
        const available = row.productAvailable
        return {
          ...row,
          available,
          invalidReason: available ? '' : (row.unavailableReason || '商品已失效')
        }
      }
      if (!row.keyName || row.productDeleted === 1) {
        return { ...row, available: false, invalidReason: row.unavailableReason || '商品已删除' }
      }
      return { ...row, available: true, invalidReason: '' }
    },

    async loadData() {
      this.loading = true
      const userDO = auth.getUser()
      const userId = userDO ? userDO.userId : 0
      const params = {
        page: this.pagination.page,
        createBy: userId,
        limit: this.pagination.limit
      }

      try {
        const res = await collectApi.getCollectList(params)
        if (res.data.code === 0) {
          const rows = res.data.data || []
          this.tableData = rows.map(row => this.mapCollectRow(row))
          this.pagination.total = res.data.total || 0
        } else {
          this.$message.error(res.data.msg || '加载失败')
        }
      } catch (err) {
        console.error('加载失败', err)
        this.$message.error('网络错误，加载失败')
      } finally {
        this.loading = false
      }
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

    goToProduct(row) {
      if (!row.available) {
        this.$message.warning(row.invalidReason || '该商品已失效，无法查看')
        return
      }
      if (row.keyId) {
        this.$router.push(`/products/${row.keyId}`)
      }
    },

    removeFavorite(id) {
      this.$confirm('确定要取消收藏该商品吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        collectApi.removeCollect(id)
          .then(res => {
            if (res.data.code === 0) {
              this.$message.success('已取消收藏')
              if (this.tableData.length === 1 && this.pagination.page > 1) {
                this.pagination.page--
              }
              this.loadData()
            } else {
              this.$message.error(res.data.msg || '取消收藏失败')
            }
          })
          .catch(err => {
            console.error('取消收藏失败', err)
            this.$message.error('网络错误，取消收藏失败')
          })
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.my-favorites {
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

.page-count {
  font-size: 14px;
  color: #909399;
  background: #f5f7fa;
  padding: 6px 16px;
  border-radius: 20px;
}

.table-card {
  border: none;
  border-radius: 12px;
}

.product-info-cell {
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.3s ease;
}

.product-info-cell.is-clickable {
  cursor: pointer;
}

.product-info-cell.is-clickable:hover {
  transform: translateX(4px);
}

.product-info-cell.is-invalid {
  cursor: not-allowed;
  opacity: 0.75;
}

.product-img-wrapper {
  position: relative;
  flex-shrink: 0;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease;
}

.product-info-cell.is-clickable:hover .product-img-wrapper {
  transform: scale(1.05);
}

.invalid-tag {
  position: absolute;
  top: 6px;
  right: 6px;
}

.product-img {
  width: 90px;
  height: 90px;
  object-fit: cover;
  display: block;
}

.product-detail {
  flex: 1;
}

.product-name {
  font-size: 15px;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 8px;
  transition: color 0.3s ease;
}

.product-info-cell.is-clickable:hover .product-name {
  color: #667eea;
}

.invalid-reason {
  font-size: 13px;
  color: #e6a23c;
}

.merchant-name {
  font-size: 13px;
  color: #909399;
  display: flex;
  align-items: center;
  gap: 4px;
}

.merchant-name i {
  color: #67c23a;
}

.price {
  font-size: 20px;
  font-weight: 700;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.price-muted {
  background: none;
  -webkit-text-fill-color: #c0c4cc;
  color: #c0c4cc;
  font-size: 14px;
}

.pagination-wrapper {
  margin-top: 24px;
  display: flex;
  justify-content: center;
}

.pagination-wrapper >>> .el-pagination.is-background .el-pager li:not(.disabled) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
</style>
