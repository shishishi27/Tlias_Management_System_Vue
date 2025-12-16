import axios from "axios"
import { ElMessage} from 'element-plus'
import router from "@/router"

// 创建axios实例
const request = axios.create({
    baseURL: '/api',
    timeout: 500000
})

// 响应拦截器
request.interceptors.response.use(
    (response) => {  // 请求成功
        return response.data
    },
    (error) => {  // 请求失败
        if (error.response.status === 401) { //===全等
            ElMessage.error('未登录')
            // 跳转到登录页面
            router.push('/login')
        } else {
            ElMessage.error('接口访问异常')
        }
        return Promise.reject(error)
    }
)

// 请求拦截器
request.interceptors.request.use(
    (config) => {  // 成功回调
        // 添加token
        const loginUser = JSON.parse(localStorage.getItem('loginUser'))
        if (loginUser && loginUser.token) {
            config.headers.token = loginUser.token
        }
        return config
    },
    (error) => {  // 请求失败
        return Promise.reject(error)
    }
)

export default request