import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/LoginView.vue'),
      meta: { public: true },
    },
    {
      path: '/',
      component: () => import('../components/AppLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'Home',
          component: () => import('../views/HomeView.vue'),
        },
        {
          path: 'trees',
          name: 'TreeList',
          component: () => import('../views/trees/TreeList.vue'),
        },
        {
          path: 'trees/new',
          name: 'TreeNew',
          component: () => import('../views/trees/TreeForm.vue'),
        },
        {
          path: 'trees/:id/edit',
          name: 'TreeEdit',
          component: () => import('../views/trees/TreeForm.vue'),
        },
        {
          path: 'species',
          name: 'SpeciesList',
          component: () => import('../views/species/SpeciesList.vue'),
        },
        {
          path: 'species/new',
          name: 'SpeciesNew',
          component: () => import('../views/species/SpeciesForm.vue'),
        },
        {
          path: 'species/:id/edit',
          name: 'SpeciesEdit',
          component: () => import('../views/species/SpeciesForm.vue'),
        },
        {
          path: 'users',
          name: 'UserList',
          component: () => import('../views/users/UserList.vue'),
        },
        {
          path: 'users/new',
          name: 'UserNew',
          component: () => import('../views/users/UserForm.vue'),
        },
        {
          path: 'users/:id/edit',
          name: 'UserEdit',
          component: () => import('../views/users/UserForm.vue'),
        },
        {
          path: 'roles',
          name: 'RoleList',
          component: () => import('../views/roles/RoleList.vue'),
        },
        {
          path: 'roles/new',
          name: 'RoleNew',
          component: () => import('../views/roles/RoleForm.vue'),
        },
        {
          path: 'roles/:id/edit',
          name: 'RoleEdit',
          component: () => import('../views/roles/RoleForm.vue'),
        },
      ],
    },
  ],
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login')
  } else if (to.meta.public && authStore.isAuthenticated) {
    next('/')
  } else {
    next()
  }
})

export default router
