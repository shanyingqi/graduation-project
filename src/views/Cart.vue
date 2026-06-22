<template>
  <div class="cart">
    <div class="page-header">
      <h2>购物车</h2>
    </div>
    <div class="cart-container">
      <el-table :data="cartItems" style="width: 100%" v-loading="loading">
        <el-table-column label="商品信息" width="400">
          <template slot-scope="scope">
            <div class="product-info-cell">
              <img :src="resolveImg(scope.row.createImgUrl)" class="product-img">
              <div class="product-detail">
                <div class="product-name">{{ scope.row.keyName }}</div>
                <div class="merchant-name">{{ scope.row.merchantName }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="价格" width="150">
          <template slot-scope="scope">
            <span class="price">¥{{ scope.row.price }}</span>
          </template>
        </el-table-column>
        <el-table-column label="数量" width="180">
          <template slot-scope="scope">
            <el-input-number
              v-model="scope.row.num"
              :min="1"
              :max="getMaxNum(scope.row)"
              size="small"
              @change="val => changeQuantity(scope.row, val)"
            ></el-input-number>
          </template>
        </el-table-column>
        <el-table-column label="小计" width="150">
          <template slot-scope="scope">
            <span class="subtotal">¥{{ formatPrice(getLineSubtotal(scope.row)) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template slot-scope="scope">
            <el-button type="danger" size="small" icon="el-icon-delete" @click="removeItem(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
       </el-table>

      <div class="pagination-wrapper" v-if="cartItems.length > 0">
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

      <div class="cart-footer" v-if="cartItems.length > 0">
        <div class="total-info">
          <span>共 {{ totalCount }} 件商品，总价：</span>
          <span class="total-price">¥{{ formatPrice(totalPrice) }}</span>
        </div>
        <el-button type="primary" size="large" @click="showSubmitDialog">提交订单</el-button>
      </div>
      <el-empty v-else description="购物车是空的"></el-empty>
    </div>

    <el-dialog
      title="提交订单"
      :visible.sync="submitDialogVisible"
      width="600px"
      :close-on-click-modal="false"
      class="submit-order-dialog"
    >
      <el-form :model="orderForm" :rules="orderRules" ref="orderForm" label-width="100px">
        <el-form-item label="收货地址" prop="address">
          <el-input
            v-model="orderForm.address"
            type="textarea"
            :rows="3"
            placeholder="请输入详细的收货地址"
          ></el-input>
        </el-form-item>
        <el-form-item label="取货方式" prop="payType">
          <el-radio-group v-model="orderForm.payType">
            <el-radio label="校内面交">
              <i class="el-icon-location-outline" style="margin-right: 5px;"></i>
              校内面交
            </el-radio>
            <el-radio label="自取">
              <i class="el-icon-shopping-bag-1" style="margin-right: 5px;"></i>
              自取
            </el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="联系人" prop="contactName">
          <el-input v-model="orderForm.contactName" placeholder="请输入联系人姓名"></el-input>
        </el-form-item>
        <el-form-item label="联系电话" prop="contactPhone">
          <el-input v-model="orderForm.contactPhone" placeholder="请输入联系电话"></el-input>
        </el-form-item>
        <el-form-item label="订单备注" prop="remark">
          <el-input
            v-model="orderForm.remark"
            type="textarea"
            :rows="2"
            placeholder="选填，如有特殊要求请在此说明"
          ></el-input>
        </el-form-item>
      </el-form>
      <div class="dialog-footer" slot="footer">
        <div class="dialog-total">
          <span>订单总价：</span>
          <span class="dialog-price">¥{{ formatPrice(totalPrice) }}</span>
        </div>
        <div class="dialog-buttons">
          <el-button @click="submitDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmSubmitOrder" :loading="submitting">确认提交</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import cartApi from '@/api/cart'
import auth from '@/utils/auth'
import { resolveAssetUrl } from '@/utils/url'

export default {
  name: 'Cart',
  data() {
    const validatePhone = (rule, value, callback) => {
      const phoneReg = /^1[3-9]\d{9}$/
      if (!value) {
        return callback(new Error('请输入联系电话'))
      }
      if (!phoneReg.test(value)) {
        return callback(new Error('请输入正确的手机号'))
      }
      callback()
    }
     return {
      cartItems: [],
      loading: false,
      LogInUser: null,
      pagination: {
        page: 1,
        limit: 10,
        total: 0
      },
      submitDialogVisible: false,
      submitting: false,
      orderForm: {
        address: '',
        payType: '',
        contactName: '',
        contactPhone: '',
        remark: ''
      },
      orderRules: {
        address: [
          { required: true, message: '请输入收货地址', trigger: 'blur' },
          { min: 5, message: '地址至少5个字符', trigger: 'blur' }
        ],
        payType: [
          { required: true, message: '请选择取货方式', trigger: 'change' }
        ],
        contactName: [
          { required: true, message: '请输入联系人姓名', trigger: 'blur' }
        ],
        contactPhone: [
          { required: true, validator: validatePhone, trigger: 'blur' }
        ]
      }
    }
  },
  computed: {
    totalCount() {
      return this.cartItems.reduce((sum, item) => sum + (Number(item.num) || 0), 0)
    },
    totalPrice() {
      return this.cartItems.reduce((sum, item) => sum + this.getLineSubtotal(item), 0)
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
    resolveImg(url) {
      return resolveAssetUrl(url) || 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534b55b7ab.jpeg'
    },

    formatPrice(value) {
      const n = Number(value)
      if (Number.isNaN(n)) return '0.00'
      return n.toFixed(2)
    },

    getLineSubtotal(item) {
      const price = Number(item.price) || 0
      const num = Number(item.num) || 0
      return price * num
    },

    getMaxNum(item) {
      const stock = Number(item.stockNum ?? item.productNum)
      return stock > 0 ? stock : 9999
    },

    loadData() {
      this.loading = true
      this.LogInUser = auth.getUser()
      const userId = this.LogInUser ? this.LogInUser.userId : 0
      const params = {
        createBy: userId,
        page: this.pagination.page,
        limit: this.pagination.limit
      }

      cartApi.getCartList(params)
        .then(res => {
          if (res.data.code === 0) {
            this.cartItems = (res.data.data || []).map(item => ({
              ...item,
              num: item.num != null && Number(item.num) > 0 ? Number(item.num) : 1
            }))
            this.pagination.total = res.data.total || 0
          } else {
            this.$message.error(res.data.msg || '加载购物车失败')
          }
        })
        .catch(err => {
          console.error('加载购物车失败', err)
          this.$message.error('网络错误，加载购物车失败')
        })
        .finally(() => {
          this.loading = false
        })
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

    removeItem(id) {
      this.$confirm('确定要删除该商品吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        cartApi.deleteCart(id)
          .then(res => {
            if (res.data.code === 0) {
              this.$message.success('删除成功')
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
    },

    changeQuantity(item, newNum) {
      let num = Number(newNum)
      if (!num || num < 1) {
        item.num = 1
        num = 1
      }

      const max = this.getMaxNum(item)
      if (num > max) {
        this.$message.warning(`库存不足，最多可购买 ${max} 件`)
        item.num = max
        num = max
      }

      cartApi.updateCart({
        id: item.id,
        num
      })
        .then(res => {
          if (res.data.code !== 0) {
            this.$message.error(res.data.msg || '更新数量失败')
            this.loadData()
          }
        })
        .catch(err => {
          console.error('更新数量失败', err)
          this.$message.error('网络错误，更新数量失败')
          this.loadData()
        })
    },

    showSubmitDialog() {
      this.submitDialogVisible = true
      this.orderForm = {
        address: '',
        payType: '',
        contactName: '',
        contactPhone: '',
        remark: ''
      }
      if (this.$refs.orderForm) {
        this.$refs.orderForm.clearValidate()
      }
    },
    confirmSubmitOrder() {
      this.$refs.orderForm.validate((valid) => {
        if (valid) {
          this.submitting = true
          const orderData = {
            ...this.orderForm,
            price: this.totalPrice,
            createBy:this.LogInUser.userId
          }
          
          cartApi.submitOrder(orderData)
            .then(res => {
              if (res.data.code === 0) {
                this.submitting = false
                this.submitDialogVisible = false
                this.$message.success('订单提交成功！')
                this.$router.push('/mine/orders')
              } else {
                this.$message.error(res.data.msg || '订单提交失败')
              }
            })
            .catch(err => {
              console.error('订单提交失败', err)
              this.$message.error('网络错误，订单提交失败')
            })
            .finally(() => {
              this.submitting = false
            })
        }
      })
    }
  }
}
</script>

<style scoped>
.cart {
  padding: 20px 0;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  margin: 0;
  font-size: 28px;
  color: #333;
}

.cart-container {
  background: #fff;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
}

.product-info-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
}

.product-detail {
  flex: 1;
}

.product-name {
  font-size: 15px;
  color: #333;
  margin-bottom: 4px;
}

.merchant-name {
  font-size: 13px;
  color: #999;
}

.price, .subtotal {
  font-size: 16px;
  color: #f56c6c;
  font-weight: bold;
}

.cart-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 2px solid #f0f0f0;
}

.total-info {
  font-size: 16px;
  color: #333;
}

.total-price {
  font-size: 32px;
  color: #f56c6c;
  font-weight: bold;
  margin-left: 8px;
}

.submit-order-dialog >>> .el-dialog__header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px 24px;
}

.submit-order-dialog >>> .el-dialog__title {
  color: white;
  font-size: 20px;
  font-weight: 600;
}

.submit-order-dialog >>> .el-dialog__headerbtn .el-dialog__close {
  color: white;
}

.submit-order-dialog >>> .el-dialog__body {
  padding: 30px 24px;
}

.submit-order-dialog >>> .el-radio {
  margin-right: 20px;
  margin-bottom: 10px;
}

.dialog-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
  margin-top: 10px;
}

.dialog-total {
  font-size: 16px;
  color: #606266;
}

.dialog-price {
  font-size: 28px;
  color: #f56c6c;
  font-weight: bold;
  margin-left: 8px;
}

.dialog-buttons {
  display: flex;
  gap: 12px;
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
