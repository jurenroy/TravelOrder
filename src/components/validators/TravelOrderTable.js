// TravelOrderTable.js

const TravelOrderTable = {
    isInitialNull(item) {
      return item.initial === null;
    },
    initialForDC(item) {
      return [15, 21, 45, 5, 3].includes(item.name_id);
    },
    initialForSC(item) {
      return [2, 100, 3, 8, 42, 34, 29, 52, 51, 36, 48, 16, 47, 17].includes(item.name_id) && item.intervals === 1;
    },
    isInitialized(item) {
      return (
<<<<<<< HEAD
        (![100, 2, 3, 8, 42, 34, 29, 36, 48, 16, 47, 48, 15, 45, 21, 13, 10, 37, 62, 53, 4, 56, 55, 60, 20, 77, 52, 51, 66, 17, 72, 73, 54, 80,43,40,71,82,81,83,87,88,79,92,93,94,95,96].includes(item.name_id) && item.initial !== null) ||
=======
        (![23, 2, 3, 8, 42, 34, 29, 36, 48, 16, 47, 48, 15, 45, 21, 13, 10, 37, 62, 53, 4, 56, 55, 60, 20, 77, 52, 51, 66, 17, 72, 73, 54, 80,43,40,71,82,81,83,87,88,79,92,93,94,95,96].includes(item.name_id) && item.initial !== null) ||
>>>>>>> b772af997aef4574fab272976b165258eb214343
        ([15, 21, 45, 5, 3].includes(item.name_id) && item.aor === 1 && item.intervals === 1) ||
        ([100, 2, 8, 42, 34, 29, 36, 48, 16, 47, 52, 51, 66, 17, 72, 73, 54, 80].includes(item.name_id) && item.intervals === 1)
      );
    },
    initializedByRD(item) {
      return [15, 21, 45, 5, 3].includes(item.name_id) && item.aor === 1 && item.intervals === 1;
    },
    initializedByDC(item) {
      return [2, 100, 8, 42, 34, 29, 52, 51, 36, 48,16, 47, 17].includes(item.name_id) && item.intervals === 1;
    },
    isNoteNull(item) {
      return item.note === null;
    },
    isNoted(item) {
      return item.note !== null;
    },
    forRecommendationNoneORDNoneChief(item) {
      const dec15 = new Date('2025-12-15');
      const itemDate = new Date(item.date);
      return (item.signature1 === null && item.note !== null && (![15, 20, 21, 45, 5, 3, 13, 10, 37, 53, 75, 56, 55, 60,  77, 62, 51, 92,93,94,95,96].includes(item.name_id))) && (item.division_id !== 5) && item.to_num == 0;
    },
    forRecommendationORDandChiefwithIntervals(item) {
      const dec15 = new Date('2025-12-15');
      const itemDate = new Date(item.date);
      return (item.signature1 === null && item.note !== null && ([15, 21, 45, 5, 3, 56, 55, 60, 13, 10, 37, 53,62,77, 51, 92,93,94,95,96].includes(item.name_id)) && item.intervals === 1);
    },
    forRecommendationCAOnotIncluded(item) {
      return !([15].includes(item.name_id) && item.aor === 0 && item.intervals === 1);
    },
    forRecommendationbyRED(item) {
      return [15, 21, 45, 5, 3].includes(item.name_id) && item.aor === 1 && item.intervals === 1;
    },
    forRecommendationToSCbyCAO(item) {
      return [2, 100, 8, 42, 34, 29, 52, 51, 36, 48,16, 47].includes(item.name_id) && item.intervals === 1;
    },
    recommendedNoneORDNoneChief(item) {
      return item.note !== null && item.signature1 !== null && ![15, 20, 21, 45, 48,3, 13, 10, 37, 62, 53, 75, 56, 55, 60, 77,92,93,94,95,96].includes(item.name_id);
    },
    recommendedORDandChiefwithIntervals(item) {
      return item.signature1 !== null && item.note !== null && ([15, 21, 45, 48,3].includes(item.name_id) || item.division_id === 5) && item.intervals === 1;
    },
    recommendedbyRED(item) {
      return [15, 21, 45, 48,3].includes(item.name_id) && item.aor === 1 && item.intervals === 1;
    },
    recommendedbyCAO(item) {
      return ([2, 100, 3, 8, 42, 34, 29, 52, 51, 36, 48,16, 47].includes(item.name_id) || item.division_id === 5) && item.intervals === 1;
    },
    forApproval(item) {
      return item.signature2 === null && item.signature1 !== null && item.to_num == 0;
    },
    forApprovalORDandChief(item) {
      return [15, 20, 21, 45, 5, 3, 13, 10, 37, 62, 53, 75, 56, 55, 60, 77, 4, 51,92,93,94,95,96].includes(item.name_id) && item.signature2 === null && item.note !== null && item.intervals === 0;
    },
    forApprovalRDinterval(item) {
      return item.name_id === 20 && item.intervals === 1;
    },
    forApprovalCAO(item) {
        return [15].includes(item.name_id) && item.aor === 0 && item.intervals === 1;
    },
    forApprovalbyRED(item) {
      return item.name_id === 20 && (item.aor !== 1 || item.intervals !== 1);
    },
    forApprovalbyBD(item) {
      return [15, 20, 21, 45, 48].includes(item.name_id) && item.aor === 1 && item.intervals === 1;
    },
    approved(item) {
      return item.signature2 !== null && item.signature1 !== null && item.note !== null && item.to_num !== 0;
    },
    approvedORD(item) {
      return [15, 20, 21, 45, 5, 13, 10, 37, 62, 53, 75,58,59, 56, 55, 60, 77, 51,92,93,94,48,95,96].includes(item.name_id) && item.signature2 !== null && item.to_num !== 0;
    },
  };


export default TravelOrderTable


//   <script>
// import axios from 'axios';
// import pdf from './PDF.vue';
// import editform from './EditForm.vue';
// import form from './Form.vue';
// import otpz from '../../components/otp/OTP.vue';
// import NoteModal from '@/components/note/Note.vue';
// import { API_BASE_URL } from '../../config';
// import { useAuthStore } from '../../store/auth';
// import { ItemIndicators } from './itemIndicators'; // Import the utility module

// export default {
//   provide() {
//     return {
//       close: this.close,
//     };
//   },
//   components: {
//     pdf,
//     otpz,
//     editform,
//     form,
//     NoteModal
//   },
//   mounted() {
//     this.fetchEmployees();
//     this.fetchNames();
//     this.fetchData();
//   },
//   beforeDestroy() {
//     clearInterval(this.fetchInterval); // Clear the interval when the component is destroyed
//   },
//   data() {
//     // ... your existing data properties
//   },
//   methods: {
//     // Replace your existing methods with calls to ItemIndicators
//     isInitialNull(item) {
//       return ItemIndicators.isInitialNull(item);
//     },
//     isInitialized(item) {
//       return ItemIndicators.isInitialized(item);
//     },
//     initializedByRD(item) {
//       return ItemIndicators.initializedByRD(item);
//     },
//     initializedByDC(item) {
//       return ItemIndicators.initializedByDC(item);
//     },
//     isNoteNull(item) {
//       return ItemIndicators.isNoteNull(item);
//     },
//     isNoted(item) {
//       return ItemIndicators.isNoted(item);
//     },
//     forRecommendationNoneORDNoneChief(item) {
//       return ItemIndicators.forRecommendationNoneORDNoneChief(item);
//     },
//     forRecommendationORDandChiefwithIntervals(item) {
//       return ItemIndicators.forRecommendationORDandChiefwithIntervals(item);
//     },
//     forRecommendationCAOnotIncluded(item) {
//       return ItemIndicators.forRecommendationCAOnotIncluded(item);
//     },
//     forRecommendationbyRED(item) {
//       return ItemIndicators.forRecommendationbyRED(item);
//     },
//     forRecommendationToSCbyCAO(item) {
//       return ItemIndicators.forRecommendationToSCbyCAO(item);
//     },
//     recommendedNoneORDNoneChief(item) {
//       return ItemIndicators.recommendedNoneORDNoneChief(item);
//     },
//     recommendedORDandChiefwithIntervals(item) {
//       return ItemIndicators.recommendedORDandChiefwithIntervals(item);
//     },
//     forApproval(item) {
//       return ItemIndicators.forApproval(item);
//     },
//     forApprovalORDandChief(item) {
//       return ItemIndicators.forApprovalORDandChief(item);
//     },
//     forApprovalRDinterval(item) {
//       return ItemIndicators.forApprovalRDinterval(item);
//     },
//     forApprovalCAO(item) {
//       return ItemIndicators.forApprovalCAO(item);
//     },
//     forApprovalbyRED(item) {
//       return ItemIndicators.forApprovalbyRED(item);
//     },
//     forApprovalbyBD(item) {
//       return ItemIndicators.forApprovalbyBD(item);
//     },
//     approved(item) {
//       return ItemIndicators.approved(item);
//     },
//     approvedORD(item) {
//       return ItemIndicators.approvedORD(item);
//     },
//     // ... your existing methods
//   },
//   computed: {
//     // ... your existing computed properties
//   },
//   watch: {
//     selectedStatus: 'fetchData',
//     selectedMonth: 'fetchData',
//     selectedYear: 'fetchData'
//   }
// }
// </script>