import { createRouter, createWebHistory } from 'vue-router';

import LayoutView from '@/views/layout/index.vue';
import IndexView from '@/views/index/index.vue';
import EmpView from '@/views/emp/index.vue';
import DeptView from '@/views/dept/index.vue';
import EmpCountView from '@/views/empCount/index.vue';
import login from '@/views/login/index.vue';

const routes = [
{ 
    path: '/', 
    name: '', 
    component: LayoutView, 
    // redirect: '/index' ,
    children: [
    { path: 'index', name: 'index', component: IndexView  },
    { path: 'emps', name: 'emp', component: EmpView  },
    { path: 'depts', name: 'dept', component: DeptView  },
    { path: 'empCount', name: 'empCount', component: EmpCountView  },
] },
{ path: '/login', name: 'login', component: login  }
];

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
});

// 路由拦截器
router.beforeEach((to, from, next) => { 
    const loginUser = localStorage.getItem('loginUser');
    if (!loginUser && to.path !== '/login') {
        next('/login');
    } else if (loginUser && to.path === '/') {
        next('/index');
    }else {
    next();
  }
});

export default router;