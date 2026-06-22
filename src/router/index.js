import Vue from 'vue'
import Router from 'vue-router'
import auth from '@/utils/auth'

const Layout = () => import('@/views/Layout.vue')
const Home = () => import('@/views/Home.vue')
const NewsList = () => import('@/views/news/List.vue')
const NewsDetail = () => import('@/views/news/Detail.vue')
const ProductList = () => import('@/views/product/List.vue')
const ProductDetail = () => import('@/views/product/Detail.vue')
const MerchantList = () => import('@/views/merchant/List.vue')
const MerchantDetail = () => import('@/views/merchant/Detail.vue')
const Cart = () => import('@/views/Cart.vue')
const Mine = () => import('@/views/mine/Index.vue')
const MyFavorites = () => import('@/views/mine/Favorites.vue')
const MyProducts = () => import('@/views/mine/Products.vue')
const ProductEditView = () => import('@/views/mine/ProductView.vue')
const ProductEdit = () => import('@/views/mine/ProductEdit.vue')
const MyReviews = () => import('@/views/mine/Reviews.vue')
const MyOrders = () => import('@/views/mine/Orders.vue')
const MySellOrders = () => import('@/views/mine/SellOrders.vue')
const OrderDetail = () => import('@/views/mine/OrderDetail.vue')
const Profile = () => import('@/views/mine/Profile.vue')
const Password = () => import('@/views/mine/Password.vue')
const TypeManage = () => import('@/views/mine/TypeManage.vue')
const TypeEdit = () => import('@/views/mine/TypeEdit.vue')
const OrderAudit = () => import('@/views/mine/OrderAudit.vue')
const ProductAudit = () => import('@/views/mine/ProductAudit.vue')
const Consultations = () => import('@/views/mine/Consultations.vue')
const Messages = () => import('@/views/mine/Messages.vue')
const TypeOrderProductNum = () => import('@/views/mine/chart/TypeOrderProductNum.vue')
const MerchantProductNum = () => import('@/views/mine/chart/MerchantProductNum.vue')
const MerchantOrderProductNum = () => import('@/views/mine/chart/MerchantOrderProductNum.vue')
const OrderProductNum = () => import('@/views/mine/chart/OrderProductNum.vue')
const MerchantTypeOrderProductNum = () => import('@/views/mine/chart/MerchantTypeOrderProductNum.vue')
const RingChart = () => import('@/views/mine/chart/RingChart.vue')
const LineChart = () => import('@/views/mine/chart/LineChart.vue')
const MerchantRanking = () => import('@/views/mine/chart/MerchantRanking.vue')
const MemberManage = () => import('@/views/mine/MemberManage.vue')
const NewsManage = () => import('@/views/mine/NewsManage.vue')
const NewsEdit = () => import('@/views/mine/NewsEdit.vue')
const NewsView = () => import('@/views/mine/NewsView.vue')
const Chat = () => import('@/views/Chat.vue')
const Login = () => import('@/views/Login.vue')
const Register = () => import('@/views/Register.vue')
const ForgotPassword = () => import('@/views/ForgotPassword.vue')
const DocsPage = () => import('@/views/DocsPage.vue')

Vue.use(Router)

const router = new Router({
  mode: 'hash',
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: Login
    },
    {
      path: '/register',
      name: 'Register',
      component: Register
    },
    {
      path: '/forgot-password',
      name: 'ForgotPassword',
      component: ForgotPassword
    },
    {
      path: '/chat/:friendId',
      name: 'Chat',
      component: Chat,
      meta: { requiresAuth: true }
    },
    {
      path: '/docs/:type',
      name: 'DocsPage',
      component: DocsPage
    },
    {
      path: '/',
      component: Layout,
      redirect: '/home',
      children: [
        {
          path: 'home',
          name: 'Home',
          component: Home
        },
        {
          path: 'news',
          name: 'NewsList',
          component: NewsList
        },
        {
          path: 'news/:id',
          name: 'NewsDetail',
          component: NewsDetail
        },
        {
          path: 'products',
          name: 'ProductList',
          component: ProductList
        },
        {
          path: 'products/:id',
          name: 'ProductDetail',
          component: ProductDetail
        },
        {
          path: 'merchants',
          name: 'MerchantList',
          component: MerchantList
        },
        {
          path: 'merchants/:id',
          name: 'MerchantDetail',
          component: MerchantDetail
        },
        {
          path: 'cart',
          name: 'Cart',
          component: Cart,
          meta: { requiresAuth: true }
        },
        {
          path: 'mine',
          name: 'Mine',
          component: Mine,
          meta: { requiresAuth: true },
          redirect: '/mine/favorites',
          children: [
            {
              path: 'favorites',
              name: 'MyFavorites',
              component: MyFavorites
            },
            {
              path: 'products',
              name: 'MyProducts',
              component: MyProducts
            },
            {
              path: 'products/view/:id',
              name: 'ProductView',
              component: ProductEditView
            },
            {
              path: 'products/edit',
              name: 'ProductEdit',
              component: ProductEdit
            },
            {
              path: 'products/edit/:id',
              name: 'ProductEditWithId',
              component: ProductEdit
            },
            {
              path: 'reviews',
              name: 'MyReviews',
              component: MyReviews
            },
            {
              path: 'messages',
              name: 'Messages',
              component: Messages
            },
            {
              path: 'consultations',
              name: 'Consultations',
              component: Consultations
            },
            {
              path: 'chart/MerchantProductNum',
              name: 'MerchantProductNum',
              component: MerchantProductNum
            },
            {
              path: 'chart/MerchantOrderProductNum',
              name: 'MerchantOrderProductNum',
              component: MerchantOrderProductNum
            },
            {
              path: 'chart/OrderProductNum',
              name: 'OrderProductNum',
              component: OrderProductNum
            },

            {
              path: 'chart/TypeOrderProductNum',
              name: 'TypeOrderProductNum',
              component: TypeOrderProductNum
            },
            {
              path: 'chart/MerchantTypeOrderProductNum',
              name: 'MerchantTypeOrderProductNum',
              component: MerchantTypeOrderProductNum
            },
            {
              path: 'chart/ring',
              name: 'RingChart',
              component: RingChart
            },
            {
              path: 'chart/line',
              name: 'LineChart',
              component: LineChart
            },
            {
              path: 'chart/MerchantRanking',
              name: 'MerchantRanking',
              component: MerchantRanking
            },
            {
              path: 'members',
              name: 'MemberManage',
              component: MemberManage
            },
            {
              path: 'news',
              name: 'NewsManage',
              component: NewsManage
            },
            {
              path: 'news/view/:id',
              name: 'NewsView',
              component: NewsView
            },
            {
              path: 'news/edit',
              name: 'NewsEdit',
              component: NewsEdit
            },
            {
              path: 'news/edit/:id',
              name: 'NewsEditWithId',
              component: NewsEdit
            },
            {
              path: 'orders',
              name: 'MyOrders',
              component: MyOrders
            },
            {
              path: 'sellOrders',
              name: 'MySellOrders',
              component: MySellOrders
            },
            {
              path: 'orders/:id',
              name: 'OrderDetail',
              component: OrderDetail
            },
            {
              path: 'profile',
              name: 'Profile',
              component: Profile
            },
            {
              path: 'password',
              name: 'Password',
              component: Password
            },
            {
              path: 'types',
              name: 'TypeManage',
              component: TypeManage
            },
            {
              path: 'types/edit',
              name: 'TypeEdit',
              component: TypeEdit
            },
            {
              path: 'types/edit/:id',
              name: 'TypeEditWithId',
              component: TypeEdit
            },
            {
              path: 'order-audit',
              name: 'OrderAudit',
              component: OrderAudit
            },
            {
              path: 'product-audit',
              name: 'ProductAudit',
              component: ProductAudit
            }
          ]
        }
      ]
    }
  ]
})

// 全局路由守卫：需要登录的页面，Token为空直接跳转登录页
router.beforeEach((to, from, next) => {
  if (to.matched.some(record => record.meta.requiresAuth)) {
    if (!auth.getToken()) {
      next({
        path: '/login',
        query: { redirect: to.fullPath }
      })
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router
