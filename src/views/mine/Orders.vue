<template>
  <div class="my-orders">
    <h2 class="page-title">我的订单</h2>

    <el-card class="search-card" shadow="never">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="订单ID">
          <el-input v-model="searchForm.id" placeholder="请输入订单ID" clearable @keyup.enter.native="handleSearch"></el-input>
        </el-form-item>
        <el-form-item label="联系人">
          <el-input v-model="searchForm.contactName" placeholder="请输入联系人" clearable @keyup.enter.native="handleSearch"></el-input>
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="searchForm.contactPhone" placeholder="请输入联系电话" clearable @keyup.enter.native="handleSearch"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">搜索</el-button>
          <el-button icon="el-icon-refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-table :data="paginatedOrders" style="width: 100%" class="orders-table" v-loading="loading">
      <el-table-column label="订单ID" width="200">
        <template slot-scope="scope">
          <span class="order-id">{{ scope.row.id }}</span>
        </template>
      </el-table-column>
      <el-table-column label="订单总价" width="150">
        <template slot-scope="scope">
          <span class="total-price">¥{{ scope.row.price }}</span>
        </template>
      </el-table-column>
       <el-table-column label="状态" width="100">
         <template slot-scope="scope">
           <el-tag :type="getStatusType(scope.row.state)" size="small">
             {{ getStatusText(scope.row.state) }}
           </el-tag>
         </template>
       </el-table-column>
      <el-table-column label="收货地址" min-width="200">
        <template slot-scope="scope">
          {{ scope.row.address || '未填写' }}
        </template>
      </el-table-column>
      <el-table-column label="联系人" width="120">
        <template slot-scope="scope">
          {{ scope.row.contactName || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="联系电话" width="140">
        <template slot-scope="scope">
          {{ scope.row.contactPhone || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="取货方式" width="120">
        <template slot-scope="scope">
          <el-tag :type="getTradeTypeTag(scope.row.payType)" size="small">
            {{ scope.row.payType || '未选择' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="订单时间" width="180">
        <template slot-scope="scope">
          {{ scope.row.createTimeStr }}
        </template>
      </el-table-column>

      <el-table-column label="操作" width="360" fixed="right">
        <template slot-scope="scope">
          <el-button type="primary" size="small" icon="el-icon-document" @click="viewDetail(scope.row.id)">详情</el-button>
          <template v-if="scope.row.state === '0'">
            <el-button type="warning" size="small" icon="el-icon-edit" @click="showEditDialog(scope.row)">修改</el-button>
            <el-button type="success" size="small" icon="el-icon-money" @click="payOrder(scope.row)">支付</el-button>
          </template>
          <template v-if="scope.row.state === '1'">
            <el-button type="danger" size="small" icon="el-icon-refresh-left" @click="upState(scope.row,10)">退款</el-button>
          </template>

          <template v-if="scope.row.state === '3'">
            <el-button type="danger" size="small" icon="el-icon-refresh-left" @click="upState(scope.row,4)">签收</el-button>
          </template>
          <template v-if="scope.row.state === '4'">
            <el-button type="danger" size="small" icon="el-icon-refresh-left" @click="upState(scope.row,5)">退货</el-button>
            <el-button type="success" size="small" icon="el-icon-refresh-left" @click="upState(scope.row,8)">交易完成</el-button>
          </template>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination-wrapper" v-if="orders.length > 0">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="currentPage"
        :page-sizes="[5, 10, 20, 50]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
      ></el-pagination>
    </div>
    <el-empty v-if="orders.length === 0" description="暂无订单"></el-empty>

    <el-dialog
      title="修改订单"
      :visible.sync="editDialogVisible"
      width="600px"
      :close-on-click-modal="false"
      class="edit-order-dialog"
    >
      <el-form :model="editForm" :rules="editRules" ref="editForm" label-width="100px">
        <el-form-item label="收货地址" prop="address">
          <el-input
            v-model="editForm.address"
            type="textarea"
            :rows="3"
            placeholder="请输入详细的收货地址"
          ></el-input>
        </el-form-item>
        <el-form-item label="取货方式" prop="payType">
          <el-radio-group v-model="editForm.payType">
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
          <el-input v-model="editForm.contactName" placeholder="请输入联系人姓名"></el-input>
        </el-form-item>
        <el-form-item label="联系电话" prop="contactPhone">
          <el-input v-model="editForm.contactPhone" placeholder="请输入联系电话"></el-input>
        </el-form-item>
        <el-form-item label="订单备注" prop="remark">
          <el-input
            v-model="editForm.remark"
            type="textarea"
            :rows="2"
            placeholder="选填，如有特殊要求请在此说明"
          ></el-input>
        </el-form-item>
      </el-form>
      <div class="dialog-footer" slot="footer">
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveEditOrder" :loading="saving">保存修改</el-button>
       </div>
     </el-dialog>

     <el-dialog
       title="在线支付"
       :visible.sync="payDialogVisible"
       width="500px"
       :close-on-click-modal="false"
       class="pay-dialog"
       @close="cancelPayment"
     >
       <div class="pay-content">
         <div class="order-price">
           <span class="price-label">订单金额：</span>
           <span class="price-value">¥{{ payingOrder ? payingOrder.price : 0 }}</span>
         </div>
         
         <div class="qr-code">
           <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='white'/%3E%3Cpath d='M10 10 h180 v180 h-180 z' fill='none' stroke='%23667eea' stroke-width='4'/%3E%3Cpath d='M20 20 h30 v30 h-30 z' fill='%23667eea'/%3E%3Cpath d='M60 60 h80 v80 h-80 z' fill='%23667eea'/%3E%3Cpath d='M80 80 h40 v40 h-40 z' fill='white'/%3E%3C/svg%3E" alt="支付二维码" class="qr-image">
           <p class="qr-tip">请使用手机扫描二维码支付</p>
         </div>
       </div>
       
       <div class="pay-footer" slot="footer">
         <el-button @click="cancelPayment">放弃</el-button>
         <el-button type="primary" @click="confirmPayment" :loading="saving">支付完成</el-button>
       </div>
     </el-dialog>
   </div>
 </template>

<script>
import orderApi from '@/api/orders'
import auth from "@/utils/auth";

export default {
  name: 'MyOrders',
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
      orders: [],
      currentPage: 1,
      pageSize: 10,
      loading: false,
      total: 0,
      searchForm: {
        id: '',
        contactName: '',
        contactPhone: ''
      },
      editDialogVisible: false,
      saving: false,
      currentEditOrder: null,
      payDialogVisible: false,
      payingOrder: null,
      editForm: {
        address: '',
        payType: '',
        contactName: '',
        contactPhone: '',
        remark: ''
      },
      editRules: {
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
    paginatedOrders() {
      return this.orders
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
        page: this.currentPage,
        limit: this.pageSize
      }
      if (this.searchForm.id) params.id = this.searchForm.id
      if (this.searchForm.contactName) params.contactName = this.searchForm.contactName
      if (this.searchForm.contactPhone) params.contactPhone = this.searchForm.contactPhone
      orderApi.getOrderList(params)
        .then(res => {
          if (res.data.code === 0) {
            this.orders = res.data.data || []
            this.total = res.data.total || 0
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
    handleSizeChange(val) {
      this.pageSize = val
      this.currentPage = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.loadData()
    },
    handleSearch() {
      this.currentPage = 1
      this.loadData()
    },
    handleReset() {
      this.searchForm = {
        id: '',
        contactName: '',
        contactPhone: ''
      }
      this.currentPage = 1
      this.loadData()
    },
     getStatusText(state) {
      const statusMap = {
        0: '未支付',
        1: '已支付',
        2: '配送中',
        3: '已送达',
        4: '已签收',
        5: '退货申请',
        6: '同意退货',
        7: '退货完成',
        8: '交易完成',
        9: '拒绝退货',
        10: '退款'
      }
      return statusMap[state] || '未知'
    },
    getStatusType(state) {
      const typeMap = {
        0: 'info',
        1: 'warning',
        2: 'danger',
        3: 'info',
        4: 'primary',
        5: 'warning',
        6: 'warning',
        7: 'danger',
        8: 'success',
        9: 'info',
        10: 'info'
      }
      return typeMap[state] || 'info'
    },
    getTradeTypeTag(type) {
      const typeMap = {
        '校内面交': 'primary',
        '自取': 'success'
      }
      return typeMap[type] || 'info'
    },
    viewDetail(id) {
      this.$router.push(`/mine/orders/${id}`)
    },
    showEditDialog(order) {
      this.currentEditOrder = order
      this.editForm = {
        address: order.address || '',
        payType: order.payType || '',
        contactName: order.contactName || '',
        contactPhone: order.contactPhone || '',
        remark: order.remark || ''
      }
      this.editDialogVisible = true
      if (this.$refs.editForm) {
        this.$refs.editForm.clearValidate()
      }
    },
    saveEditOrder() {
      this.$refs.editForm.validate((valid) => {
        if (!valid || !this.currentEditOrder) return

        this.saving = true
        orderApi.updateOrder({
          id: this.currentEditOrder.id,
          address: this.editForm.address,
          payType: this.editForm.payType,
          contactName: this.editForm.contactName,
          contactPhone: this.editForm.contactPhone,
          remark: this.editForm.remark
        })
          .then(res => {
            if (res.data.code === 0) {
              this.$message.success('订单修改成功！')
              this.editDialogVisible = false
              this.loadData()
            } else {
              this.$message.error(res.data.msg || '修改失败')
            }
          })
          .catch(err => {
            console.error('修改订单失败', err)
            this.$message.error('网络错误，修改失败')
          })
          .finally(() => {
            this.saving = false
          })
      })
    },
    payOrder(order) {
      this.payingOrder = order
      this.payDialogVisible = true
    },
    confirmPayment() {
      if (!this.payingOrder) return
      
      this.saving = true
      orderApi.updateOrder({
        id: this.payingOrder.id,
        state: 1
      })
        .then(res => {
          if (res.data.code === 0) {
            this.$message.success('支付成功')
            this.payingOrder.state = 1
            this.payDialogVisible = false
            this.loadData()
          } else {
            this.$message.error(res.data.msg || '支付失败')
          }
        })
        .catch(err => {
          console.error('支付失败', err)
          this.$message.error('网络错误，支付失败')
        })
        .finally(() => {
          this.saving = false
        })
    },
    cancelPayment() {
      this.payDialogVisible = false
      this.payingOrder = null
    },
    upState(order,state) {
      let name = '';
      if(state===2){
        name = '配送中';
      }else if(state===3){
        name = '已送达';
      }else if(state===4){
        name = '已签收';
      }else if(state===5){
        name = '退货申请';
      }else if(state===6){
        name = '同意退货';
      }else if(state===7){
        name = '退货完成';
      }else if(state===8){
        name = '交易完成';
      }else if(state===9){
        name = '拒绝退货';
      }
      this.$confirm('确定'+name+'吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.saving = true
        orderApi.updateOrder({
          id: order.id,
          state: state
        })
            .then(res => {
              if (res.data.code === 0) {
                this.$message.success(name+'已提交')
                order.state = String(state)
                this.loadData()
              } else {
                this.$message.error(res.data.msg || name+'失败')
              }
            })
            .catch(err => {
              console.error(name+'失败', err)
              this.$message.error('网络错误，'+name+'失败')
            })
            .finally(() => {
              this.saving = false
            })
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.my-orders {
  padding: 30px;
}

.search-card {
  margin-bottom: 20px;
  border: none;
  border-radius: 12px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.page-title {
  margin: 0 0 24px 0;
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
  background: linear-gradient(180deg, #f5576c 0%, #f093fb 100%);
  border-radius: 2px;
}

.orders-table {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
}

.order-id {
  font-family: 'Courier New', monospace;
  font-weight: 600;
  color: #667eea;
}

.total-price {
  font-size: 18px;
  font-weight: 700;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.pagination-wrapper {
  margin-top: 30px;
  display: flex;
  justify-content: center;
}

.pagination-wrapper >>> .el-pagination {
  display: flex;
  align-items: center;
}

.pagination-wrapper >>> .el-pagination.is-background .el-pager li:not(.disabled).active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.edit-order-dialog >>> .el-dialog__header {
  background: linear-gradient(135deg, #f5576c 0%, #f093fb 100%);
  color: white;
  padding: 20px 24px;
}

.edit-order-dialog >>> .el-dialog__title {
  color: white;
  font-size: 20px;
  font-weight: 600;
}

.edit-order-dialog >>> .el-dialog__headerbtn .el-dialog__close {
  color: white;
}

.edit-order-dialog >>> .el-dialog__body {
  padding: 30px 24px;
}

.edit-order-dialog >>> .el-radio {
  margin-right: 20px;
  margin-bottom: 10px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
  margin-top: 10px;
}

.pay-dialog >>> .el-dialog__header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px 24px;
}

.pay-dialog >>> .el-dialog__title {
  color: white;
  font-size: 20px;
  font-weight: 600;
}

.pay-dialog >>> .el-dialog__headerbtn .el-dialog__close {
  color: white;
}

.pay-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
}

.order-price {
  font-size: 18px;
  margin-bottom: 30px;
}

.price-label {
  color: #909399;
  margin-right: 10px;
}

.price-value {
  font-size: 32px;
  font-weight: bold;
  color: #f5576c;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.qr-code {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.qr-image {
  width: 200px;
  height: 200px;
  border: 2px solid #667eea;
  border-radius: 12px;
  padding: 10px;
  background: white;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
}

.qr-tip {
  margin-top: 15px;
  font-size: 14px;
  color: #606266;
}

.pay-footer {
  display: flex;
  justify-content: center;
  gap: 12px;
  padding-top: 10px;
}
</style>
