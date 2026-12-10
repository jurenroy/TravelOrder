const sampleData = [
  {
    id: "employee-77",

    name: "John Wick",

    type: "employee",

    children: [
      /*
            |--------------------------------------------------------------------------
            | Travel Orders (Many)
            |--------------------------------------------------------------------------
            */

      {
        id: "travel-orders",

        name: "Travel Orders",

        type: "folder",

        children: [
          {
            id: "to-944",

            name: "Travel Order #944",

            type: "travel_order",

            data: {
              travel_order_id: 1830,

              to_number: 944,

              destination: "Barangay Limonda, Opol, Misamis Oriental",

              purpose: "Consultation with the Concerned ICCs/IPs",

              departure: "2026-07-23",

              arrival: "2026-07-23",

              approved: true,

              cancelled: false,

              hasClearance: true,

              hasCertificate: true,

              pdf: "travel_order_944.pdf",

              clearance: "travel_clearance_944.pdf",

              coa: "certificate_944.pdf",

              status: "Complete",

              remarks: "",

              actions: [
                {
                  label: "View Travel Order",
                  action: "view_to",
                },

                {
                  label: "View Travel Clearance",
                  action: "view_clearance",
                },

                {
                  label: "View Certificate of Appearance",
                  action: "view_coa",
                },

                {
                  label: "Initialize",
                  action: "initialize",
                },

                {
                  label: "Recommend",
                  action: "recommend",
                },

                {
                  label: "Create Clearance",
                  action: "create_clearance",
                },

                {
                  label: "Approve",
                  action: "approve",
                },

                {
                  label: "Cancel",
                  action: "cancel",
                },
              ],
            },
          },

          {
            id: "to-945",

            name: "Travel Order #945",

            type: "travel_order",

            data: {
              travel_order_id: 1831,

              to_number: 945,

              destination: "Malaybalay City",

              purpose: "Field Validation",

              departure: "2026-07-28",

              arrival: "2026-07-29",

              approved: true,

              cancelled: false,

              hasClearance: false,

              hasCertificate: false,

              pdf: "travel_order_945.pdf",

              clearance: null,

              coa: null,

              status: "Incomplete",

              remarks: "Certificate of Appearance missing.",

              actions: [
                {
                  label: "View Travel Order",
                  action: "view_to",
                },

                {
                  label: "View Travel Clearance",
                  action: "view_clearance",
                },

                {
                  label: "View Certificate of Appearance",
                  action: "view_coa",
                },

                {
                  label: "Initialize",
                  action: "initialize",
                },

                {
                  label: "Recommend",
                  action: "recommend",
                },

                {
                  label: "Create Clearance",
                  action: "create_clearance",
                },

                {
                  label: "Approve",
                  action: "approve",
                },

                {
                  label: "Cancel",
                  action: "cancel",
                },
              ],
            },
          },
        ],
      },

      /*
            |--------------------------------------------------------------------------
            | Leave Forms (Many)
            |--------------------------------------------------------------------------
            */

      {
        id: "leave-folder",

        name: "Leave Forms",

        type: "folder",

        children: [
          {
            id: "leave-559",

            name: "Wellness Leave",

            type: "leave",

            data: {
              leaveform_id: 559,

              leave_type: "Wellness Leave",

              dates: "May 28, 2026",

              approved: true,

              cancelled: false,

              pdf: "leave559.pdf",

              status: "Complete",

              remarks: "",

              actions: [
                {
                  label: "View PDF",

                  action: "view_pdf",
                },

                {
                  label: "View Balance",

                  action: "balance",
                },

                {
                  label: "Certify",

                  action: "certify",
                },

                {
                  label: "Recommend",

                  action: "recommend",
                },

                {
                  label: "Approve",

                  action: "approve",
                },

                {
                  label: "Cancel",

                  action: "cancel",
                },
              ],
            },
          },
        ],
      },

      /*
            |--------------------------------------------------------------------------
            | Special Orders (Many)
            |--------------------------------------------------------------------------
            */

      {
        id: "special-order-folder",

        name: "Special Orders",

        type: "folder",

        children: [
          {
            id: "rso-2026-002",

            name: "RSO No. 2026-002",

            type: "special_order",

            data: {
              number: "RSO No. 2026-002",

              subject: "Conduct of Management/Staff Meeting",

              pdf: "rso2026002.pdf",

              status: "Complete",

              remarks: "",

              actions: [
                {
                  label: "View PDF",

                  action: "view_pdf",
                },
              ],
            },
          },
        ],
      },

      /*
            |--------------------------------------------------------------------------
            | Daily Time Record (Only One)
            |--------------------------------------------------------------------------
            */

      {
        id: "dtr-folder",

        name: "Daily Time Record",

        type: "folder",

        children: [
          {
            id: "dtr-july",

            name: "July 2026 DTR",

            type: "dtr",

            data: {
              signedBySupervisor: true,

              pdf: "dtr_july2026.pdf",

              status: "Complete",

              remarks: "",

              actions: [
                {
                  label: "View PDF",

                  action: "view_pdf",
                },

                {
                  label: "Request",

                  action: "request",
                },

                {
                  label: "Approve Request",

                  action: "approve_request",
                },
              ],
            },
          },
        ],
      },

      /*
            |--------------------------------------------------------------------------
            | Accomplishment Report (Only One)
            |--------------------------------------------------------------------------
            */

      {
        id: "accomplishment-folder",

        name: "Accomplishment Report",

        type: "folder",

        children: [
          {
            id: "accomplishment-july",

            name: "July 2026 Accomplishment Report",

            type: "accomplishment",

            data: {
              signedBySupervisor: false,

              pdf: "accomplishment_july.pdf",

              status: "Incomplete",

              remarks: "Awaiting supervisor signature.",

              actions: [
                {
                  label: "View",

                  action: "view_pdf",
                },

                {
                  label: "Approve",

                  action: "approve",
                },
              ],
            },
          },
        ],
      },

      /*
            |--------------------------------------------------------------------------
            | Other Documents
            |--------------------------------------------------------------------------
            */

      {
        id: "other-documents",

        name: "Other Documents",

        type: "folder",

        allow_upload: true,

        children: [
          {
            id: "training-cert",

            name: "Training Certificate.pdf",

            type: "upload",

            data: {
              file: "training_certificate.pdf",

              status: "Complete",

              remarks: "",

              actions: [
                {
                  label: "View",

                  action: "view_pdf",
                },

                {
                  label: "Delete",

                  action: "delete",
                },
              ],
            },
          },

          {
            id: "medical",

            name: "Medical Certificate.pdf",

            type: "upload",

            data: {
              file: "medical_certificate.pdf",

              status: "Complete",

              remarks: "",

              actions: [
                {
                  label: "View",

                  action: "view_pdf",
                },

                {
                  label: "Delete",

                  action: "delete",
                },
              ],
            },
          },
        ],
      },
    ],
  },
];

export default sampleData;
