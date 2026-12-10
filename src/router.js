import { createRouter, createWebHistory } from 'vue-router';

import { useAuthStore } from './store/auth';
// import dashboard from './views/dashboard.vue';
// import leaveform from './views/leaveform.vue'
import ictsrf from './views/ictsrf/dashboard.vue';
import rso from './views/rso/dashboard.vue';

import Layout from './views/layoutV2/Layout.vue';
import Dashboard from './views/dashboard/Dashboard.vue';

import Services from './views/services/Services.vue';
import TravelOrder from './views/travelorderV2/Dashboard.vue';
import LeaveForm from './views/leaveform/Dashboard.vue'
import RequestForm from './views/requestform/dashboard.vue'
// import LeaveForm from './views/leaveform/Dashboard.vue';
import FADRF from './views/FADRF/dashboard.vue';


import registration from './views/Registration.vue';
import employeelist from './views/EmployeelistV2.vue';
import editpage from './views/EditPageV2.vue';
import logout from './components/logout/Logout.vue';

import ChatVue from './views/chat/Blank.vue';


// import PDF from './views/FADRF/JobOrder/PDF.vue';
import PDF from './views/Overtime/Tracker.vue';

import CALENDAR from './views/calendar/dashboard.vue'
import TravelClearance from './views/travelorderV2/TravelClearance.vue'
import AuditTrails from './views/travelorderV2/AuditTrails.vue'

import PassSlip from "@/views/passslip/Dashboard.vue";
import attendance from './views/attendance/dashboard.vue'
import payslip from './views/payslip/dashboard.vue'
import payslipcos from './views/payslip/cos/dashboard.vue'
import payslipreg from './views/payslip/regular/dashboard.vue'
import leavecredit from './views/leaveform/LeaveBenefit.vue';
import accomplishment from './views/accomplishment/dash.vue'
import report from "@/views/accomplishmentreport/Dashboard.vue";
import attendancetable from './views/attendance/attendancetable.vue'
import timerequest from './views/attendance/TimeRequests/Index.vue'
import overtime from './views/Overtime/Tracker.vue';
import memo from './views/Memo/Dashboard.vue';
import summary from './views/summary/dash.vue'
import reservation from './views/Reservation/Dashboard.vue'
import ictsummary from './views/ictsrf/summary.vue'

const routes = [
  {
      path: '/',
      component: Layout,
      meta: { requiresAuth: false },
      children: [
      {
        path: '/',
        name: 'dashboard',
        component: Dashboard,
        meta: { requiresAuth: false }
      },
      {
        path: '/payslipreg',
        name: 'payslipreg',
        component: payslipreg,
        meta: { requiresAuth: true }
      },
      {
        path: '/payslipcos',
        name: 'payslipcos',
        component: payslipcos,
        meta: { requiresAuth: true }
      },
      {
        path: '/payslip',
        name: 'payslip',
        component: payslip,
        meta: { requiresAuth: true }
      },
      {
        path: '/dtr',
        name: 'dtr',
        component: attendance,
        meta: { requiresAuth: true }
      },
      {
        path: '/services',
        name: 'services',
        component: Services,
        meta: { requiresAuth: true }
      },
      {
        path: '/travelorder',
        name: 'TravelOrder',
        component: TravelOrder,
        meta: { requiresAuth: true }
      },
      {
        path: '/leaveform',
        name: 'LeaveForm',
        component: LeaveForm,
        meta: { requiresAuth: true }
      },
      {
        path: '/ICTSRF',
        name: 'ICTSRF',
        component: ictsrf,
        meta: { requiresAuth: true }
      },
      {
        path: '/rso',
        name: 'rso',
        component: rso,
        meta: { requiresAuth: true }
      },
      {
        path: '/registration',
        name: 'registration',
        component: registration,
        meta: { requiresAuth: true }
      },
      {
        path: '/employeelist',
        name: 'employeelist',
        component: employeelist,
        meta: { requiresAuth: true }
      },
      {
        path: '/settings',
        name: 'editpage',
        component: editpage,
        meta: { requiresAuth: true }
      },
      {
        path: '/logout',
        name: 'logout',
        component: logout,
        meta: { requiresAuth: true }
      },
      {
        path: '/chat',
        name: 'chat',
        component: ChatVue,
        meta: { requiresAuth: false }
      },
      {
        path: '/requestform',
        name: 'requestform',
        component: RequestForm,
        meta: { requiresAuth: true}
      },
      {
        path: '/FADRF',
        name: 'FADRF',
        component: FADRF,
        meta: { requiresAuth: true }
      },
      {
        path: '/travelclearance',
        name: 'TravelClearance',
        component: TravelClearance,
        meta: { requiresAuth: true }
      },
      {
        path: '/audit-trails',
        name: 'AuditTrails',
        component: AuditTrails,
        meta: { requiresAuth: true }
      },
      {
        path: "/passslip",
        name: "PassSlip",
        component: PassSlip,
        meta: { requiresAuth: true },
      },
      {
        path: '/payslipreg',
        name: 'payslipreg',
        component: payslipreg,
        meta: { requiresAuth: true }
      },
      {
        path: '/payslipcos',
        name: 'payslipcos',
        component: payslipcos,
        meta: { requiresAuth: true }
      },
      {
        path: '/payslip',
        name: 'payslip',
        component: payslip,
        meta: { requiresAuth: true }
      },
      {
        path: '/dtr',
        name: 'dtr',
        component: attendance,
        meta: { requiresAuth: true }
      },
      {
        path: '/timelog',
        name: 'timelog',
        component: attendancetable,
        meta: { requiresAuth: true }
      },
      {
        path: '/timerequest',
        name: 'timerequest',
        component: timerequest,
        meta: { requiresAuth: true }
      },
      {
        path: '/overtime',
        name: 'overtime',
        component: overtime,
        meta: { requiresAuth: true }
      },
      {
        path: '/memo',
        name: 'memo',
        component: memo,
        meta: { requiresAuth: true }
      },
      {
        path: '/reservation',
        name: 'reservation',
        component: reservation,
        meta: { requiresAuth: true }
      },
       {
        path: '/leavecredit',
        name: 'LeaveCredit',
        component: leavecredit,
        meta: { requiresAuth: true }
      },
      {
        path: "/attachment",
        name: "Accomplishment",
        component: accomplishment,
        meta: { requiresAuth: true },
      },
      {
        path: "/summary",
        name: "Summary",
        component: summary,
        meta: { requiresAuth: true },
      },
      {
        path: "/ictsummary",
        name: "ictsummary",
        component: ictsummary,
        meta: { requiresAuth: true },
      },
      {
        path: "/report",
        name: "Report",
        component: report,
        meta: { requiresAuth: true },
      },
      ]
    },
    {
      path: '/pedeep',
      component: PDF,
      meta: { requiresAuth: false },
    },
    {
      path: '/calendar',
      component: CALENDAR,
      meta: { requiresAuth: false },
    }
    

];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore(); // Use the Pinia store
  if (to.name === 'TravelOrder' ) {
    document.title = 'MGB Travel Order Form';
  } else if (to.name === 'LeaveForm' ) {
    document.title = 'MGB Leave Form';
  } else if (to.name === 'PassSlip' ) {
    document.title = 'MGB Pass Slip';
  } else if (to.name === 'ICTSRF' ) {
    document.title = 'MGB ICT Request Form';
  } else if (to.name === 'rso' ) {
    document.title = 'MGB Special Order';
  } else if (to.name === 'services' ){
    document.title = 'MGBXPress Desk';
  } else if (to.name === 'registration' ){
    document.title = 'MGBXPortal Registration';
  } else if (to.name === 'registration' ){
    document.title = 'MGBXPortal Registration';
  } else if (to.name === 'registration' ){
    document.title = 'MGBXPortal Registration';
  } else if (to.name === 'employeelist' ){
    document.title = 'MGBXPortal Employees';
  } else if (to.name === 'settings' ){
    document.title = 'MGBXPortal Edit Page';
  } else if (to.name === 'requestform'){
    document.title = 'Procurement Request Form';
  } else if (to.name === 'FADRF' ){
    document.title = 'Admin Request Form';
  } else if (to.name === 'TravelClearance' ){
    document.title = 'Travel Clearance Form';
  } else if (to.name === 'AuditTrails' ){
    document.title = 'Audit Trails';
  } else if (to.name === 'dtr' ){
    document.title = 'Daily Time Record';
  }else {
    document.title = 'MGB Application Form';
  }
  if (to.matched.some(record => record.meta.requiresAuth)) {
    if (!authStore.isLoggedIn) {
      next({
        path: '/',
        query: { redirect: to.fullPath }
      })
      
    } else {
      next()
    }
  } else {
    
    next()
  }
})

export default router;


