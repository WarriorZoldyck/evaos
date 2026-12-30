export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      agenda_appointment_events: {
        Row: {
          action: string
          actor_id: string | null
          appointment_id: string
          clinic_id: string
          created_at: string
          from_status: Database["public"]["Enums"]["agenda_appt_status"] | null
          id: number
          payload: NonNullable<Json>
          to_status: Database["public"]["Enums"]["agenda_appt_status"] | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          appointment_id: string
          clinic_id: string
          created_at?: string
          from_status?: Database["public"]["Enums"]["agenda_appt_status"] | null
          id?: never
          payload?: NonNullable<Json>
          to_status?: Database["public"]["Enums"]["agenda_appt_status"] | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          appointment_id?: string
          clinic_id?: string
          created_at?: string
          from_status?: Database["public"]["Enums"]["agenda_appt_status"] | null
          id?: never
          payload?: NonNullable<Json>
          to_status?: Database["public"]["Enums"]["agenda_appt_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "agenda_appointment_events_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "agenda_appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_appointment_events_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "agenda_patient_my_appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_appointment_events_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "agenda_clinics"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_appointment_requests: {
        Row: {
          appointment_id: string
          clinic_id: string
          created_at: string
          id: string
          note: string | null
          patient_id: string
          preferred_date: string | null
          preferred_period: string | null
          request_type: string
          resolved_at: string | null
          resolved_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          appointment_id: string
          clinic_id: string
          created_at?: string
          id?: string
          note?: string | null
          patient_id: string
          preferred_date?: string | null
          preferred_period?: string | null
          request_type: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
        }
        Update: {
          appointment_id?: string
          clinic_id?: string
          created_at?: string
          id?: string
          note?: string | null
          patient_id?: string
          preferred_date?: string | null
          preferred_period?: string | null
          request_type?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_appointment_requests_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "agenda_appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_appointment_requests_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "agenda_patient_my_appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_appointment_requests_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "agenda_clinics"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_appointments: {
        Row: {
          chair_id: string
          clinic_id: string
          clinical_notes: string | null
          created_at: string
          created_by: string | null
          dentist_id: string
          ends_at: string
          id: string
          is_overbook: boolean
          kind: Database["public"]["Enums"]["agenda_appt_kind"]
          overbook_authorized_by: string | null
          overbook_reason: string | null
          patient_id: string
          procedure: string
          reception_notes: string | null
          source: string
          starts_at: string
          status: Database["public"]["Enums"]["agenda_appt_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chair_id: string
          clinic_id: string
          clinical_notes?: string | null
          created_at?: string
          created_by?: string | null
          dentist_id: string
          ends_at: string
          id?: string
          is_overbook?: boolean
          kind?: Database["public"]["Enums"]["agenda_appt_kind"]
          overbook_authorized_by?: string | null
          overbook_reason?: string | null
          patient_id: string
          procedure: string
          reception_notes?: string | null
          source?: string
          starts_at: string
          status?: Database["public"]["Enums"]["agenda_appt_status"]
          updated_at?: string
        }
        Update: {
          chair_id?: string
          clinic_id?: string
          clinical_notes?: string | null
          created_at?: string
          created_by?: string | null
          dentist_id?: string
          ends_at?: string
          id?: string
          is_overbook?: boolean
          kind?: Database["public"]["Enums"]["agenda_appt_kind"]
          overbook_authorized_by?: string | null
          overbook_reason?: string | null
          patient_id?: string
          procedure?: string
          reception_notes?: string | null
          source?: string
          starts_at?: string
          status?: Database["public"]["Enums"]["agenda_appt_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_appointments_chair_id_fkey"
            columns: ["chair_id"]
            isOneToOne: false
            referencedRelation: "agenda_chairs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_appointments_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "agenda_clinics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_appointments_dentist_id_fkey"
            columns: ["dentist_id"]
            isOneToOne: false
            referencedRelation: "agenda_dentists"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_blocks: {
        Row: {
          chair_id: string | null
          clinic_id: string
          created_at: string
          created_by: string | null
          dentist_id: string | null
          ends_at: string
          id: string
          kind: Database["public"]["Enums"]["agenda_block_kind"]
          reason: string
          scope: Database["public"]["Enums"]["agenda_block_scope"]
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          chair_id?: string | null
          clinic_id: string
          created_at?: string
          created_by?: string | null
          dentist_id?: string | null
          ends_at: string
          id?: string
          kind?: Database["public"]["Enums"]["agenda_block_kind"]
          reason: string
          scope: Database["public"]["Enums"]["agenda_block_scope"]
          starts_at: string
        }
        Update: {
          chair_id?: string | null
          clinic_id?: string
          created_at?: string
          created_by?: string | null
          dentist_id?: string | null
          ends_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["agenda_block_kind"]
          reason?: string
          scope?: Database["public"]["Enums"]["agenda_block_scope"]
          starts_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_blocks_chair_id_fkey"
            columns: ["chair_id"]
            isOneToOne: false
            referencedRelation: "agenda_chairs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_blocks_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "agenda_clinics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_blocks_dentist_id_fkey"
            columns: ["dentist_id"]
            isOneToOne: false
            referencedRelation: "agenda_dentists"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_chairs: {
        Row: {
          active: boolean
          clinic_id: string
          color: string
          created_at: string
          id: string
          name: string
          room: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          clinic_id: string
          color?: string
          created_at?: string
          id?: string
          name: string
          room?: string | null
        }
        Update: {
          active?: boolean
          clinic_id?: string
          color?: string
          created_at?: string
          id?: string
          name?: string
          room?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agenda_chairs_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "agenda_clinics"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_clinic_members: {
        Row: {
          active: boolean
          allowed_dentists: string[] | null
          clinic_id: string
          created_at: string
          dentist_id: string | null
          id: string
          patient_id: string | null
          role: Database["public"]["Enums"]["agenda_member_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          allowed_dentists?: string[] | null
          clinic_id: string
          created_at?: string
          dentist_id?: string | null
          id?: string
          patient_id?: string | null
          role: Database["public"]["Enums"]["agenda_member_role"]
          user_id: string
        }
        Update: {
          active?: boolean
          allowed_dentists?: string[] | null
          clinic_id?: string
          created_at?: string
          dentist_id?: string | null
          id?: string
          patient_id?: string | null
          role?: Database["public"]["Enums"]["agenda_member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_clinic_members_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "agenda_clinics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_clinic_members_dentist_id_fkey"
            columns: ["dentist_id"]
            isOneToOne: false
            referencedRelation: "agenda_dentists"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_clinics: {
        Row: {
          created_at: string
          id: string
          name: string
          settings: NonNullable<Json>
          timezone: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          settings?: NonNullable<Json>
          timezone?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          settings?: NonNullable<Json>
          timezone?: string
        }
        Relationships: []
      }
      agenda_dentist_work_hours: {
        Row: {
          dentist_id: string
          end_time: string
          id: string
          start_time: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          dentist_id: string
          end_time: string
          id?: string
          start_time: string
          weekday: number
        }
        Update: {
          dentist_id?: string
          end_time?: string
          id?: string
          start_time?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "agenda_dentist_work_hours_dentist_id_fkey"
            columns: ["dentist_id"]
            isOneToOne: false
            referencedRelation: "agenda_dentists"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_dentists: {
        Row: {
          active: boolean
          clinic_id: string
          color: string
          created_at: string
          cro: string | null
          default_chair_id: string | null
          id: string
          name: string
          short_name: string | null
          specialty: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          clinic_id: string
          color?: string
          created_at?: string
          cro?: string | null
          default_chair_id?: string | null
          id?: string
          name: string
          short_name?: string | null
          specialty?: string | null
        }
        Update: {
          active?: boolean
          clinic_id?: string
          color?: string
          created_at?: string
          cro?: string | null
          default_chair_id?: string | null
          id?: string
          name?: string
          short_name?: string | null
          specialty?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agenda_dentists_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "agenda_clinics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_dentists_default_chair_id_fkey"
            columns: ["default_chair_id"]
            isOneToOne: false
            referencedRelation: "agenda_chairs"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_waitlist: {
        Row: {
          clinic_id: string
          created_at: string
          dentist_id: string | null
          id: string
          notes: string | null
          patient_id: string
          preferred_period: string | null
          procedure: string
        }
        ComputedFields: never
        Insert: {
          clinic_id: string
          created_at?: string
          dentist_id?: string | null
          id?: string
          notes?: string | null
          patient_id: string
          preferred_period?: string | null
          procedure: string
        }
        Update: {
          clinic_id?: string
          created_at?: string
          dentist_id?: string | null
          id?: string
          notes?: string | null
          patient_id?: string
          preferred_period?: string | null
          procedure?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_waitlist_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "agenda_clinics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_waitlist_dentist_id_fkey"
            columns: ["dentist_id"]
            isOneToOne: false
            referencedRelation: "agenda_dentists"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_pending_transactions: {
        Row: {
          ai_response_message: string | null
          amount: number
          approved_transaction_id: string | null
          attachment_url: string | null
          bank_account_id: string | null
          barcode: string | null
          card_terminal_id: string | null
          category: string | null
          client_id: string | null
          company_id: string | null
          competence_date: string | null
          confidence_score: number | null
          contact_name: string | null
          created_at: string
          credit_card_id: string | null
          description: string
          fingerprint: string | null
          id: string
          installment_number: number | null
          installments: number | null
          installments_total: number | null
          notes: string | null
          original_amount: number | null
          original_message: string | null
          payment_date: string | null
          payment_method: string | null
          reviewed_at: string | null
          series_id: string | null
          source: string
          status: string
          subcategory: string | null
          subcategory2: string | null
          supplier_id: string | null
          transaction_status: string | null
          type: string
          user_id: string
          wallet_id: string | null
        }
        ComputedFields: never
        Insert: {
          ai_response_message?: string | null
          amount: number
          approved_transaction_id?: string | null
          attachment_url?: string | null
          bank_account_id?: string | null
          barcode?: string | null
          card_terminal_id?: string | null
          category?: string | null
          client_id?: string | null
          company_id?: string | null
          competence_date?: string | null
          confidence_score?: number | null
          contact_name?: string | null
          created_at?: string
          credit_card_id?: string | null
          description: string
          fingerprint?: string | null
          id?: string
          installment_number?: number | null
          installments?: number | null
          installments_total?: number | null
          notes?: string | null
          original_amount?: number | null
          original_message?: string | null
          payment_date?: string | null
          payment_method?: string | null
          reviewed_at?: string | null
          series_id?: string | null
          source?: string
          status?: string
          subcategory?: string | null
          subcategory2?: string | null
          supplier_id?: string | null
          transaction_status?: string | null
          type: string
          user_id: string
          wallet_id?: string | null
        }
        Update: {
          ai_response_message?: string | null
          amount?: number
          approved_transaction_id?: string | null
          attachment_url?: string | null
          bank_account_id?: string | null
          barcode?: string | null
          card_terminal_id?: string | null
          category?: string | null
          client_id?: string | null
          company_id?: string | null
          competence_date?: string | null
          confidence_score?: number | null
          contact_name?: string | null
          created_at?: string
          credit_card_id?: string | null
          description?: string
          fingerprint?: string | null
          id?: string
          installment_number?: number | null
          installments?: number | null
          installments_total?: number | null
          notes?: string | null
          original_amount?: number | null
          original_message?: string | null
          payment_date?: string | null
          payment_method?: string | null
          reviewed_at?: string | null
          series_id?: string | null
          source?: string
          status?: string
          subcategory?: string | null
          subcategory2?: string | null
          supplier_id?: string | null
          transaction_status?: string | null
          type?: string
          user_id?: string
          wallet_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_pending_transactions_approved_transaction_id_fkey"
            columns: ["approved_transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_usage_counters: {
        Row: {
          messages_used: number
          period_year_month: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          messages_used?: number
          period_year_month: string
          updated_at?: string
          user_id: string
        }
        Update: {
          messages_used?: number
          period_year_month?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      asaas_customers: {
        Row: {
          asaas_customer_id: string
          cpf_cnpj: string
          created_at: string
          email: string | null
          name: string | null
          phone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          asaas_customer_id: string
          cpf_cnpj: string
          created_at?: string
          email?: string | null
          name?: string | null
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          asaas_customer_id?: string
          cpf_cnpj?: string
          created_at?: string
          email?: string | null
          name?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      asaas_integrations: {
        Row: {
          api_key_encrypted: string
          api_key_iv: string
          bank_account_id: string
          company_id: string | null
          created_at: string
          id: string
          initial_balance_synced: number | null
          last_error: string | null
          last_sync_at: string | null
          sync_status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          api_key_encrypted: string
          api_key_iv: string
          bank_account_id: string
          company_id?: string | null
          created_at?: string
          id?: string
          initial_balance_synced?: number | null
          last_error?: string | null
          last_sync_at?: string | null
          sync_status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          api_key_encrypted?: string
          api_key_iv?: string
          bank_account_id?: string
          company_id?: string | null
          created_at?: string
          id?: string
          initial_balance_synced?: number | null
          last_error?: string | null
          last_sync_at?: string | null
          sync_status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      asaas_sync_items: {
        Row: {
          amount: number
          asaas_id: string
          asaas_status: string | null
          created_at: string
          date: string
          description: string | null
          id: string
          integration_id: string
          match_status: string
          matched_transaction_id: string | null
          payload: NonNullable<Json>
          provider: string
          source_type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          asaas_id: string
          asaas_status?: string | null
          created_at?: string
          date: string
          description?: string | null
          id?: string
          integration_id: string
          match_status?: string
          matched_transaction_id?: string | null
          payload?: NonNullable<Json>
          provider?: string
          source_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          asaas_id?: string
          asaas_status?: string | null
          created_at?: string
          date?: string
          description?: string | null
          id?: string
          integration_id?: string
          match_status?: string
          matched_transaction_id?: string | null
          payload?: NonNullable<Json>
          provider?: string
          source_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "asaas_sync_items_integration_id_fkey"
            columns: ["integration_id"]
            isOneToOne: false
            referencedRelation: "asaas_integrations"
            referencedColumns: ["id"]
          },
        ]
      }
      asaas_webhook_events: {
        Row: {
          asaas_payment_id: string | null
          asaas_subscription_id: string | null
          event_id: string | null
          event_type: string
          id: string
          payload: NonNullable<Json>
          processed_at: string
        }
        ComputedFields: never
        Insert: {
          asaas_payment_id?: string | null
          asaas_subscription_id?: string | null
          event_id?: string | null
          event_type: string
          id?: string
          payload: NonNullable<Json>
          processed_at?: string
        }
        Update: {
          asaas_payment_id?: string | null
          asaas_subscription_id?: string | null
          event_id?: string | null
          event_type?: string
          id?: string
          payload?: NonNullable<Json>
          processed_at?: string
        }
        Relationships: []
      }
      bank_accounts: {
        Row: {
          account_number: string | null
          agency_number: string | null
          company_id: string | null
          created_at: string | null
          id: string
          initial_balance: number
          name: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_number?: string | null
          agency_number?: string | null
          company_id?: string | null
          created_at?: string | null
          id?: string
          initial_balance?: number
          name: string
          type: string
          user_id: string
        }
        Update: {
          account_number?: string | null
          agency_number?: string | null
          company_id?: string | null
          created_at?: string | null
          id?: string
          initial_balance?: number
          name?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_accounts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      belvo_integrations: {
        Row: {
          bank_account_id: string | null
          company_id: string | null
          created_at: string
          environment: string
          id: string
          initial_balance_synced: number | null
          institution: string | null
          institution_display_name: string | null
          last_error: string | null
          last_sync_at: string | null
          link_id: string
          sync_status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bank_account_id?: string | null
          company_id?: string | null
          created_at?: string
          environment?: string
          id?: string
          initial_balance_synced?: number | null
          institution?: string | null
          institution_display_name?: string | null
          last_error?: string | null
          last_sync_at?: string | null
          link_id: string
          sync_status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          bank_account_id?: string | null
          company_id?: string | null
          created_at?: string
          environment?: string
          id?: string
          initial_balance_synced?: number | null
          institution?: string | null
          institution_display_name?: string | null
          last_error?: string | null
          last_sync_at?: string | null
          link_id?: string
          sync_status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      budget_approval_notifications: {
        Row: {
          created_at: string
          pending_id: string
          status: string
          transaction_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          pending_id: string
          status?: string
          transaction_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          pending_id?: string
          status?: string
          transaction_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_approval_notifications_pending_id_fkey"
            columns: ["pending_id"]
            isOneToOne: true
            referencedRelation: "ai_pending_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budget_approval_notifications_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_targets: {
        Row: {
          category_name: string
          company_id: string | null
          created_at: string
          id: string
          kind: string
          target_amount: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category_name: string
          company_id?: string | null
          created_at?: string
          id?: string
          kind: string
          target_amount?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          category_name?: string
          company_id?: string | null
          created_at?: string
          id?: string
          kind?: string
          target_amount?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_targets_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      card_terminals: {
        Row: {
          acquirer: string | null
          affiliation_key: string | null
          auto_anticipation: boolean
          bank_account_id: string
          company_id: string | null
          created_at: string | null
          credit_rate: number | null
          debit_rate: number | null
          id: string
          name: string
          rates_info: string | null
          settlement_days_credit: number | null
          settlement_days_debit: number | null
          unique_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acquirer?: string | null
          affiliation_key?: string | null
          auto_anticipation?: boolean
          bank_account_id: string
          company_id?: string | null
          created_at?: string | null
          credit_rate?: number | null
          debit_rate?: number | null
          id?: string
          name: string
          rates_info?: string | null
          settlement_days_credit?: number | null
          settlement_days_debit?: number | null
          unique_id?: string | null
          user_id: string
        }
        Update: {
          acquirer?: string | null
          affiliation_key?: string | null
          auto_anticipation?: boolean
          bank_account_id?: string
          company_id?: string | null
          created_at?: string | null
          credit_rate?: number | null
          debit_rate?: number | null
          id?: string
          name?: string
          rates_info?: string | null
          settlement_days_credit?: number | null
          settlement_days_debit?: number | null
          unique_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "card_terminals_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_terminals_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          company_id: string | null
          created_at: string | null
          dre_section: string | null
          id: string
          name: string
          parent_id: string | null
          sort_order: number
          type: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string | null
          dre_section?: string | null
          id?: string
          name: string
          parent_id?: string | null
          sort_order?: number
          type?: string | null
          user_id: string
        }
        Update: {
          company_id?: string | null
          created_at?: string | null
          dre_section?: string | null
          id?: string
          name?: string
          parent_id?: string | null
          sort_order?: number
          type?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          cnpj_cpf: string | null
          company_id: string | null
          created_at: string | null
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cnpj_cpf?: string | null
          company_id?: string | null
          created_at?: string | null
          id?: string
          name: string
          user_id: string
        }
        Update: {
          cnpj_cpf?: string | null
          company_id?: string | null
          created_at?: string | null
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "clients_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      clinic_appointments: {
        Row: {
          chair: string
          clinic_user_id: string | null
          confirmed: boolean
          created_at: string
          date: string
          duration: number
          id: string
          notes: string | null
          patient_id: string
          procedure_id: string | null
          professional_id: string
          status: string
          time: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chair?: string
          clinic_user_id?: string | null
          confirmed?: boolean
          created_at?: string
          date: string
          duration?: number
          id: string
          notes?: string | null
          patient_id: string
          procedure_id?: string | null
          professional_id: string
          status?: string
          time: string
          updated_at?: string
        }
        Update: {
          chair?: string
          clinic_user_id?: string | null
          confirmed?: boolean
          created_at?: string
          date?: string
          duration?: number
          id?: string
          notes?: string | null
          patient_id?: string
          procedure_id?: string | null
          professional_id?: string
          status?: string
          time?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinic_appointments_clinic_user_id_fkey"
            columns: ["clinic_user_id"]
            isOneToOne: false
            referencedRelation: "clinic_users"
            referencedColumns: ["id"]
          },
        ]
      }
      clinic_documents: {
        Row: {
          clinic_user_id: string | null
          content: string
          created_at: string
          date: string
          id: string
          patient_id: string
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          clinic_user_id?: string | null
          content: string
          created_at?: string
          date?: string
          id: string
          patient_id: string
          title: string
          type: string
        }
        Update: {
          clinic_user_id?: string | null
          content?: string
          created_at?: string
          date?: string
          id?: string
          patient_id?: string
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinic_documents_clinic_user_id_fkey"
            columns: ["clinic_user_id"]
            isOneToOne: false
            referencedRelation: "clinic_users"
            referencedColumns: ["id"]
          },
        ]
      }
      clinic_evolutions: {
        Row: {
          auto: boolean | null
          clinic_user_id: string | null
          created_at: string
          date: string
          id: string
          patient_id: string
          professional_id: string | null
          text: string
        }
        ComputedFields: never
        Insert: {
          auto?: boolean | null
          clinic_user_id?: string | null
          created_at?: string
          date?: string
          id: string
          patient_id: string
          professional_id?: string | null
          text: string
        }
        Update: {
          auto?: boolean | null
          clinic_user_id?: string | null
          created_at?: string
          date?: string
          id?: string
          patient_id?: string
          professional_id?: string | null
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinic_evolutions_clinic_user_id_fkey"
            columns: ["clinic_user_id"]
            isOneToOne: false
            referencedRelation: "clinic_users"
            referencedColumns: ["id"]
          },
        ]
      }
      clinic_inventory: {
        Row: {
          category: string
          clinic_user_id: string | null
          cost: number
          created_at: string
          id: string
          min: number
          name: string
          qty: number
          supplier: string | null
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          clinic_user_id?: string | null
          cost?: number
          created_at?: string
          id: string
          min?: number
          name: string
          qty?: number
          supplier?: string | null
          unit?: string
          updated_at?: string
        }
        Update: {
          category?: string
          clinic_user_id?: string | null
          cost?: number
          created_at?: string
          id?: string
          min?: number
          name?: string
          qty?: number
          supplier?: string | null
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinic_inventory_clinic_user_id_fkey"
            columns: ["clinic_user_id"]
            isOneToOne: false
            referencedRelation: "clinic_users"
            referencedColumns: ["id"]
          },
        ]
      }
      clinic_odontograms: {
        Row: {
          clinic_user_id: string | null
          condition: string
          created_at: string
          date: string
          faces: string[] | null
          id: string
          item_id: string | null
          notes: string | null
          patient_id: string
          status: string
          tooth: string
        }
        ComputedFields: never
        Insert: {
          clinic_user_id?: string | null
          condition: string
          created_at?: string
          date?: string
          faces?: string[] | null
          id?: string
          item_id?: string | null
          notes?: string | null
          patient_id: string
          status?: string
          tooth: string
        }
        Update: {
          clinic_user_id?: string | null
          condition?: string
          created_at?: string
          date?: string
          faces?: string[] | null
          id?: string
          item_id?: string | null
          notes?: string | null
          patient_id?: string
          status?: string
          tooth?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinic_odontograms_clinic_user_id_fkey"
            columns: ["clinic_user_id"]
            isOneToOne: false
            referencedRelation: "clinic_users"
            referencedColumns: ["id"]
          },
        ]
      }
      clinic_patients: {
        Row: {
          address: Json | null
          allergies: string[] | null
          birth_date: string | null
          clinic_user_id: string | null
          conditions: string[] | null
          cpf: string | null
          created_at: string
          email: string | null
          gender: string | null
          id: string
          insurance: string | null
          name: string
          notes: string | null
          phone: string | null
          tags: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: Json | null
          allergies?: string[] | null
          birth_date?: string | null
          clinic_user_id?: string | null
          conditions?: string[] | null
          cpf?: string | null
          created_at?: string
          email?: string | null
          gender?: string | null
          id: string
          insurance?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Update: {
          address?: Json | null
          allergies?: string[] | null
          birth_date?: string | null
          clinic_user_id?: string | null
          conditions?: string[] | null
          cpf?: string | null
          created_at?: string
          email?: string | null
          gender?: string | null
          id?: string
          insurance?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinic_patients_clinic_user_id_fkey"
            columns: ["clinic_user_id"]
            isOneToOne: false
            referencedRelation: "clinic_users"
            referencedColumns: ["id"]
          },
        ]
      }
      clinic_team_invites: {
        Row: {
          accepted_at: string | null
          accepted_user_id: string | null
          clinic_name: string
          created_at: string
          id: string
          invite_code: string
          member_email: string
          member_name: string
          member_phone: string | null
          owner_user_id: string
          permissions: NonNullable<Json>
          role_key: string
          role_label: string
          status: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_user_id?: string | null
          clinic_name?: string
          created_at?: string
          id?: string
          invite_code: string
          member_email: string
          member_name: string
          member_phone?: string | null
          owner_user_id: string
          permissions?: NonNullable<Json>
          role_key?: string
          role_label?: string
          status?: string
        }
        Update: {
          accepted_at?: string | null
          accepted_user_id?: string | null
          clinic_name?: string
          created_at?: string
          id?: string
          invite_code?: string
          member_email?: string
          member_name?: string
          member_phone?: string | null
          owner_user_id?: string
          permissions?: NonNullable<Json>
          role_key?: string
          role_label?: string
          status?: string
        }
        Relationships: []
      }
      clinic_transactions: {
        Row: {
          amount: number
          category: string
          clinic_user_id: string | null
          created_at: string
          date: string
          description: string
          due_date: string
          id: string
          method: string
          patient_id: string | null
          plan_id: string | null
          status: string
          type: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: string
          clinic_user_id?: string | null
          created_at?: string
          date: string
          description: string
          due_date: string
          id: string
          method?: string
          patient_id?: string | null
          plan_id?: string | null
          status?: string
          type: string
        }
        Update: {
          amount?: number
          category?: string
          clinic_user_id?: string | null
          created_at?: string
          date?: string
          description?: string
          due_date?: string
          id?: string
          method?: string
          patient_id?: string | null
          plan_id?: string | null
          status?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinic_transactions_clinic_user_id_fkey"
            columns: ["clinic_user_id"]
            isOneToOne: false
            referencedRelation: "clinic_users"
            referencedColumns: ["id"]
          },
        ]
      }
      clinic_treatment_plans: {
        Row: {
          approved_at: string | null
          clinic_user_id: string | null
          created_at: string
          discount: number | null
          id: string
          installments: number | null
          items: NonNullable<Json>
          method: string | null
          patient_id: string
          professional_id: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          clinic_user_id?: string | null
          created_at?: string
          discount?: number | null
          id: string
          installments?: number | null
          items?: NonNullable<Json>
          method?: string | null
          patient_id: string
          professional_id: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          clinic_user_id?: string | null
          created_at?: string
          discount?: number | null
          id?: string
          installments?: number | null
          items?: NonNullable<Json>
          method?: string | null
          patient_id?: string
          professional_id?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinic_treatment_plans_clinic_user_id_fkey"
            columns: ["clinic_user_id"]
            isOneToOne: false
            referencedRelation: "clinic_users"
            referencedColumns: ["id"]
          },
        ]
      }
      clinic_users: {
        Row: {
          avatar: string | null
          clinic_name: string
          created_at: string
          cro: string | null
          email: string
          eva_user_id: string | null
          id: string
          is_active: boolean
          name: string
          password_hash: string
          phone: string | null
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar?: string | null
          clinic_name?: string
          created_at?: string
          cro?: string | null
          email: string
          eva_user_id?: string | null
          id?: string
          is_active?: boolean
          name: string
          password_hash: string
          phone?: string | null
          role?: string
          updated_at?: string
        }
        Update: {
          avatar?: string | null
          clinic_name?: string
          created_at?: string
          cro?: string | null
          email?: string
          eva_user_id?: string | null
          id?: string
          is_active?: boolean
          name?: string
          password_hash?: string
          phone?: string | null
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      clinic_whatsapp_connections: {
        Row: {
          access_token: string
          clinic_user_id: string
          connected: boolean
          created_at: string
          display_phone: string | null
          graph_version: string
          id: string
          last_verified_at: string | null
          phone_number_id: string
          quality_rating: string | null
          updated_at: string
          verified_name: string | null
          verify_token: string
          waba_id: string
          webhook_verified: boolean
        }
        ComputedFields: never
        Insert: {
          access_token?: string
          clinic_user_id: string
          connected?: boolean
          created_at?: string
          display_phone?: string | null
          graph_version?: string
          id?: string
          last_verified_at?: string | null
          phone_number_id?: string
          quality_rating?: string | null
          updated_at?: string
          verified_name?: string | null
          verify_token?: string
          waba_id?: string
          webhook_verified?: boolean
        }
        Update: {
          access_token?: string
          clinic_user_id?: string
          connected?: boolean
          created_at?: string
          display_phone?: string | null
          graph_version?: string
          id?: string
          last_verified_at?: string | null
          phone_number_id?: string
          quality_rating?: string | null
          updated_at?: string
          verified_name?: string | null
          verify_token?: string
          waba_id?: string
          webhook_verified?: boolean
        }
        Relationships: []
      }
      clinic_whatsapp_conversations: {
        Row: {
          archived: boolean
          clinic_user_id: string
          contact_name: string
          created_at: string
          id: string
          last_message_at: string
          lead_id: string | null
          patient_id: string | null
          phone: string
          phone_digits: string
          unread_count: number
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          clinic_user_id: string
          contact_name?: string
          created_at?: string
          id?: string
          last_message_at?: string
          lead_id?: string | null
          patient_id?: string | null
          phone?: string
          phone_digits: string
          unread_count?: number
        }
        Update: {
          archived?: boolean
          clinic_user_id?: string
          contact_name?: string
          created_at?: string
          id?: string
          last_message_at?: string
          lead_id?: string | null
          patient_id?: string | null
          phone?: string
          phone_digits?: string
          unread_count?: number
        }
        Relationships: []
      }
      clinic_whatsapp_messages: {
        Row: {
          author: string | null
          body: string
          clinic_user_id: string
          contact_name: string | null
          contact_phone: string | null
          conversation_id: string
          created_at: string
          direction: string
          error_message: string | null
          id: string
          message_type: string
          status: string
          wa_message_id: string | null
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          body?: string
          clinic_user_id: string
          contact_name?: string | null
          contact_phone?: string | null
          conversation_id: string
          created_at?: string
          direction: string
          error_message?: string | null
          id?: string
          message_type?: string
          status?: string
          wa_message_id?: string | null
        }
        Update: {
          author?: string | null
          body?: string
          clinic_user_id?: string
          contact_name?: string | null
          contact_phone?: string | null
          conversation_id?: string
          created_at?: string
          direction?: string
          error_message?: string | null
          id?: string
          message_type?: string
          status?: string
          wa_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clinic_whatsapp_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "clinic_whatsapp_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      closed_bill_cycles: {
        Row: {
          bank_account_id: string | null
          closed_at: string
          closed_by: string
          created_at: string
          credit_card_id: string | null
          cycle_key: string
          id: string
          note: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bank_account_id?: string | null
          closed_at?: string
          closed_by: string
          created_at?: string
          credit_card_id?: string | null
          cycle_key: string
          id?: string
          note?: string | null
          user_id: string
        }
        Update: {
          bank_account_id?: string | null
          closed_at?: string
          closed_by?: string
          created_at?: string
          credit_card_id?: string | null
          cycle_key?: string
          id?: string
          note?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "closed_bill_cycles_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "closed_bill_cycles_credit_card_id_fkey"
            columns: ["credit_card_id"]
            isOneToOne: false
            referencedRelation: "credit_cards"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          cnpj: string
          created_at: string | null
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cnpj: string
          created_at?: string | null
          id?: string
          name: string
          user_id: string
        }
        Update: {
          cnpj?: string
          created_at?: string | null
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      credit_cards: {
        Row: {
          bank_account_id: string
          closing_day: number
          company_id: string | null
          created_at: string | null
          due_day: number
          id: string
          last_four_digits: string | null
          limit: number
          name: string
          parent_card_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bank_account_id: string
          closing_day: number
          company_id?: string | null
          created_at?: string | null
          due_day: number
          id?: string
          last_four_digits?: string | null
          limit: number
          name: string
          parent_card_id?: string | null
          user_id: string
        }
        Update: {
          bank_account_id?: string
          closing_day?: number
          company_id?: string | null
          created_at?: string | null
          due_day?: number
          id?: string
          last_four_digits?: string | null
          limit?: number
          name?: string
          parent_card_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_cards_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_cards_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_cards_parent_card_id_fkey"
            columns: ["parent_card_id"]
            isOneToOne: false
            referencedRelation: "credit_cards"
            referencedColumns: ["id"]
          },
        ]
      }
      eva_knowledge: {
        Row: {
          company_id: string | null
          content: string | null
          created_at: string
          error: string | null
          file_name: string
          file_path: string
          file_type: string
          id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          content?: string | null
          created_at?: string
          error?: string | null
          file_name: string
          file_path: string
          file_type: string
          id?: string
          status?: string
          user_id: string
        }
        Update: {
          company_id?: string | null
          content?: string | null
          created_at?: string
          error?: string | null
          file_name?: string
          file_path?: string
          file_type?: string
          id?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      goal_movements: {
        Row: {
          amount: number
          created_at: string | null
          description: string | null
          goal_id: string
          id: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string | null
          description?: string | null
          goal_id: string
          id?: string
          type: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          description?: string | null
          goal_id?: string
          id?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goal_movements_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          allocation_mode: string
          allocation_percent: number
          auto_reserve_amount: number | null
          auto_reserve_enabled: boolean
          auto_reserve_frequency: string | null
          auto_reserve_per_expense: number | null
          auto_reserve_per_sale: number | null
          company_id: string | null
          created_at: string | null
          current_amount: number
          deadline: string | null
          goal_type: string
          icon: string | null
          id: string
          name: string
          target_amount: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          allocation_mode?: string
          allocation_percent?: number
          auto_reserve_amount?: number | null
          auto_reserve_enabled?: boolean
          auto_reserve_frequency?: string | null
          auto_reserve_per_expense?: number | null
          auto_reserve_per_sale?: number | null
          company_id?: string | null
          created_at?: string | null
          current_amount?: number
          deadline?: string | null
          goal_type?: string
          icon?: string | null
          id?: string
          name: string
          target_amount?: number
          user_id: string
        }
        Update: {
          allocation_mode?: string
          allocation_percent?: number
          auto_reserve_amount?: number | null
          auto_reserve_enabled?: boolean
          auto_reserve_frequency?: string | null
          auto_reserve_per_expense?: number | null
          auto_reserve_per_sale?: number | null
          company_id?: string | null
          created_at?: string | null
          current_amount?: number
          deadline?: string | null
          goal_type?: string
          icon?: string | null
          id?: string
          name?: string
          target_amount?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goals_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      hub_audit_log: {
        Row: {
          action: string
          actor_user_id: string
          created_at: string
          id: string
          owner_id: string
          payload: Json | null
          resource_id: string | null
          resource_type: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_user_id: string
          created_at?: string
          id?: string
          owner_id: string
          payload?: Json | null
          resource_id?: string | null
          resource_type?: string | null
        }
        Update: {
          action?: string
          actor_user_id?: string
          created_at?: string
          id?: string
          owner_id?: string
          payload?: Json | null
          resource_id?: string | null
          resource_type?: string | null
        }
        Relationships: []
      }
      hub_invitations: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          owner_id: string
          role: string
          status: string
          token: string
          workspace_id: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          owner_id: string
          role?: string
          status?: string
          token?: string
          workspace_id?: string | null
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          owner_id?: string
          role?: string
          status?: string
          token?: string
          workspace_id?: string | null
        }
        Relationships: []
      }
      itau_integrations: {
        Row: {
          account_digit: string | null
          account_number: string | null
          agency: string | null
          bank_account_id: string | null
          certificate_encrypted: string | null
          certificate_iv: string | null
          client_id: string
          client_secret_encrypted: string
          client_secret_iv: string
          company_id: string | null
          created_at: string
          environment: string
          id: string
          initial_balance_synced: number | null
          last_error: string | null
          last_sync_at: string | null
          sync_status: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_digit?: string | null
          account_number?: string | null
          agency?: string | null
          bank_account_id?: string | null
          certificate_encrypted?: string | null
          certificate_iv?: string | null
          client_id: string
          client_secret_encrypted: string
          client_secret_iv: string
          company_id?: string | null
          created_at?: string
          environment?: string
          id?: string
          initial_balance_synced?: number | null
          last_error?: string | null
          last_sync_at?: string | null
          sync_status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_digit?: string | null
          account_number?: string | null
          agency?: string | null
          bank_account_id?: string | null
          certificate_encrypted?: string | null
          certificate_iv?: string | null
          client_id?: string
          client_secret_encrypted?: string
          client_secret_iv?: string
          company_id?: string | null
          created_at?: string
          environment?: string
          id?: string
          initial_balance_synced?: number | null
          last_error?: string | null
          last_sync_at?: string | null
          sync_status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      pluggy_integrations: {
        Row: {
          bank_account_id: string
          company_id: string | null
          connector_id: number | null
          created_at: string
          encrypted_meta: NonNullable<Json>
          id: string
          initial_balance_synced: number | null
          institution_name: string | null
          item_status: string | null
          last_error: string | null
          last_sync_at: string | null
          pluggy_account_id: string
          pluggy_item_id: string
          sync_status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bank_account_id: string
          company_id?: string | null
          connector_id?: number | null
          created_at?: string
          encrypted_meta?: NonNullable<Json>
          id?: string
          initial_balance_synced?: number | null
          institution_name?: string | null
          item_status?: string | null
          last_error?: string | null
          last_sync_at?: string | null
          pluggy_account_id: string
          pluggy_item_id: string
          sync_status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          bank_account_id?: string
          company_id?: string | null
          connector_id?: number | null
          created_at?: string
          encrypted_meta?: NonNullable<Json>
          id?: string
          initial_balance_synced?: number | null
          institution_name?: string | null
          item_status?: string | null
          last_error?: string | null
          last_sync_at?: string | null
          pluggy_account_id?: string
          pluggy_item_id?: string
          sync_status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      pricing_configurations: {
        Row: {
          hours_per_month: number | null
          id: string
          matrix_values: Json | null
          profit_margin: number | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          hours_per_month?: number | null
          id?: string
          matrix_values?: Json | null
          profit_margin?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          hours_per_month?: number | null
          id?: string
          matrix_values?: Json | null
          profit_margin?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      pricing_procedure_items: {
        Row: {
          description: string
          id: string
          procedure_id: string | null
          value: number | null
        }
        ComputedFields: never
        Insert: {
          description: string
          id?: string
          procedure_id?: string | null
          value?: number | null
        }
        Update: {
          description?: string
          id?: string
          procedure_id?: string | null
          value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "pricing_procedure_items_procedure_id_fkey"
            columns: ["procedure_id"]
            isOneToOne: false
            referencedRelation: "pricing_procedures"
            referencedColumns: ["id"]
          },
        ]
      }
      pricing_procedures: {
        Row: {
          created_at: string | null
          desired_price: number | null
          execution_time: number | null
          id: string
          name: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          desired_price?: number | null
          execution_time?: number | null
          id?: string
          name: string
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          desired_price?: number | null
          execution_time?: number | null
          id?: string
          name?: string
          user_id?: string | null
        }
        Relationships: []
      }
      pricing_v2_configurations: {
        Row: {
          company_id: string | null
          day_overrides: NonNullable<Json>
          days_per_week: number | null
          excluded_days: NonNullable<Json>
          hours_per_day: number | null
          hours_per_month: number
          id: string
          num_rooms: number
          observe_holidays: boolean
          productive_loss_pct: number
          reference_month: string | null
          tax_rate: number
          updated_at: string | null
          user_id: string
          weekday_schedule: NonNullable<Json>
          work_weekdays: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          day_overrides?: NonNullable<Json>
          days_per_week?: number | null
          excluded_days?: NonNullable<Json>
          hours_per_day?: number | null
          hours_per_month?: number
          id?: string
          num_rooms?: number
          observe_holidays?: boolean
          productive_loss_pct?: number
          reference_month?: string | null
          tax_rate?: number
          updated_at?: string | null
          user_id: string
          weekday_schedule?: NonNullable<Json>
          work_weekdays?: NonNullable<Json>
        }
        Update: {
          company_id?: string | null
          day_overrides?: NonNullable<Json>
          days_per_week?: number | null
          excluded_days?: NonNullable<Json>
          hours_per_day?: number | null
          hours_per_month?: number
          id?: string
          num_rooms?: number
          observe_holidays?: boolean
          productive_loss_pct?: number
          reference_month?: string | null
          tax_rate?: number
          updated_at?: string | null
          user_id?: string
          weekday_schedule?: NonNullable<Json>
          work_weekdays?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "pricing_v2_configurations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      pricing_v2_cost_items: {
        Row: {
          category: string
          company_id: string | null
          config_id: string
          cost_group: string
          description: string
          frequency: string
          id: string
          sort_order: number
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          category?: string
          company_id?: string | null
          config_id: string
          cost_group: string
          description?: string
          frequency?: string
          id?: string
          sort_order?: number
          user_id: string
          value?: number
        }
        Update: {
          category?: string
          company_id?: string | null
          config_id?: string
          cost_group?: string
          description?: string
          frequency?: string
          id?: string
          sort_order?: number
          user_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "pricing_v2_cost_items_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pricing_v2_cost_items_config_id_fkey"
            columns: ["config_id"]
            isOneToOne: false
            referencedRelation: "pricing_v2_configurations"
            referencedColumns: ["id"]
          },
        ]
      }
      pricing_v2_procedure_items: {
        Row: {
          description: string
          id: string
          procedure_id: string
          unit_type: string
          value: number
        }
        ComputedFields: never
        Insert: {
          description?: string
          id?: string
          procedure_id: string
          unit_type?: string
          value?: number
        }
        Update: {
          description?: string
          id?: string
          procedure_id?: string
          unit_type?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "pricing_v2_procedure_items_procedure_id_fkey"
            columns: ["procedure_id"]
            isOneToOne: false
            referencedRelation: "pricing_v2_procedures"
            referencedColumns: ["id"]
          },
        ]
      }
      pricing_v2_procedures: {
        Row: {
          company_id: string | null
          created_at: string | null
          desired_price: number
          execution_time: number
          id: string
          name: string
          quantity: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string | null
          desired_price?: number
          execution_time?: number
          id?: string
          name: string
          quantity?: number
          user_id: string
        }
        Update: {
          company_id?: string | null
          created_at?: string | null
          desired_price?: number
          execution_time?: number
          id?: string
          name?: string
          quantity?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pricing_v2_procedures_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          cpf: string | null
          full_name: string | null
          id: string
          transaction_form_fields: Json | null
          updated_at: string | null
          whatsapp_number: string | null
          whatsapp_reminders_days: number[] | null
          whatsapp_reminders_enabled: boolean | null
          whatsapp_reminders_last_sent_date: string | null
          whatsapp_reminders_time: string | null
          whatsapp_reminders_weekdays_only: boolean | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          cpf?: string | null
          full_name?: string | null
          id: string
          transaction_form_fields?: Json | null
          updated_at?: string | null
          whatsapp_number?: string | null
          whatsapp_reminders_days?: number[] | null
          whatsapp_reminders_enabled?: boolean | null
          whatsapp_reminders_last_sent_date?: string | null
          whatsapp_reminders_time?: string | null
          whatsapp_reminders_weekdays_only?: boolean | null
        }
        Update: {
          avatar_url?: string | null
          cpf?: string | null
          full_name?: string | null
          id?: string
          transaction_form_fields?: Json | null
          updated_at?: string | null
          whatsapp_number?: string | null
          whatsapp_reminders_days?: number[] | null
          whatsapp_reminders_enabled?: boolean | null
          whatsapp_reminders_last_sent_date?: string | null
          whatsapp_reminders_time?: string | null
          whatsapp_reminders_weekdays_only?: boolean | null
        }
        Relationships: []
      }
      recurring_transactions: {
        Row: {
          amount: number
          attachment_url: string | null
          bank_account_id: string | null
          barcode: string | null
          card_terminal_id: string | null
          category: string
          client_id: string | null
          company_id: string | null
          competence_date: string | null
          contact_name: string | null
          created_at: string | null
          credit_card_id: string | null
          day_of_month: number | null
          day_of_week: number | null
          description: string
          end_date: string | null
          frequency: string
          id: string
          installment_number: number | null
          installments: number | null
          installments_total: number | null
          is_reconciled: boolean | null
          last_updated_amount: number | null
          month: number | null
          notes: string | null
          original_amount: number | null
          payment_date: string | null
          payment_method: string | null
          series_id: string | null
          start_date: string
          status: string | null
          subcategory: string | null
          subcategory2: string | null
          supplier_id: string | null
          total_amount: number | null
          type: Database["public"]["Enums"]["transaction_type"]
          user_id: string
          wallet_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          attachment_url?: string | null
          bank_account_id?: string | null
          barcode?: string | null
          card_terminal_id?: string | null
          category: string
          client_id?: string | null
          company_id?: string | null
          competence_date?: string | null
          contact_name?: string | null
          created_at?: string | null
          credit_card_id?: string | null
          day_of_month?: number | null
          day_of_week?: number | null
          description: string
          end_date?: string | null
          frequency: string
          id?: string
          installment_number?: number | null
          installments?: number | null
          installments_total?: number | null
          is_reconciled?: boolean | null
          last_updated_amount?: number | null
          month?: number | null
          notes?: string | null
          original_amount?: number | null
          payment_date?: string | null
          payment_method?: string | null
          series_id?: string | null
          start_date: string
          status?: string | null
          subcategory?: string | null
          subcategory2?: string | null
          supplier_id?: string | null
          total_amount?: number | null
          type: Database["public"]["Enums"]["transaction_type"]
          user_id: string
          wallet_id?: string | null
        }
        Update: {
          amount?: number
          attachment_url?: string | null
          bank_account_id?: string | null
          barcode?: string | null
          card_terminal_id?: string | null
          category?: string
          client_id?: string | null
          company_id?: string | null
          competence_date?: string | null
          contact_name?: string | null
          created_at?: string | null
          credit_card_id?: string | null
          day_of_month?: number | null
          day_of_week?: number | null
          description?: string
          end_date?: string | null
          frequency?: string
          id?: string
          installment_number?: number | null
          installments?: number | null
          installments_total?: number | null
          is_reconciled?: boolean | null
          last_updated_amount?: number | null
          month?: number | null
          notes?: string | null
          original_amount?: number | null
          payment_date?: string | null
          payment_method?: string | null
          series_id?: string | null
          start_date?: string
          status?: string | null
          subcategory?: string | null
          subcategory2?: string | null
          supplier_id?: string | null
          total_amount?: number | null
          type?: Database["public"]["Enums"]["transaction_type"]
          user_id?: string
          wallet_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recurring_transactions_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_transactions_card_terminal_id_fkey"
            columns: ["card_terminal_id"]
            isOneToOne: false
            referencedRelation: "card_terminals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_transactions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_transactions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_transactions_credit_card_id_fkey"
            columns: ["credit_card_id"]
            isOneToOne: false
            referencedRelation: "credit_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_transactions_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_coupon_redemptions: {
        Row: {
          coupon_id: string
          id: string
          redeemed_at: string
          subscription_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          coupon_id: string
          id?: string
          redeemed_at?: string
          subscription_id?: string | null
          user_id: string
        }
        Update: {
          coupon_id?: string
          id?: string
          redeemed_at?: string
          subscription_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_coupon_redemptions_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "subscription_coupons"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_coupons: {
        Row: {
          applies_to_cycle: string | null
          applies_to_plan_slug: string | null
          code: string
          created_at: string
          description: string | null
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean
          max_uses: number | null
          used_count: number
        }
        ComputedFields: never
        Insert: {
          applies_to_cycle?: string | null
          applies_to_plan_slug?: string | null
          code: string
          created_at?: string
          description?: string | null
          discount_type: string
          discount_value: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          used_count?: number
        }
        Update: {
          applies_to_cycle?: string | null
          applies_to_plan_slug?: string | null
          code?: string
          created_at?: string
          description?: string | null
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          used_count?: number
        }
        Relationships: []
      }
      subscription_plans: {
        Row: {
          created_at: string
          description: string | null
          extra_user_price_cents: number
          features: NonNullable<Json>
          id: string
          is_active: boolean
          max_accounts: number | null
          max_hub_members: number
          max_users: number
          monthly_ai_messages: number | null
          name: string
          price_cents: number
          slug: string
          sort_order: number
          yearly_price_cents: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          extra_user_price_cents?: number
          features?: NonNullable<Json>
          id?: string
          is_active?: boolean
          max_accounts?: number | null
          max_hub_members?: number
          max_users?: number
          monthly_ai_messages?: number | null
          name: string
          price_cents: number
          slug: string
          sort_order?: number
          yearly_price_cents?: number | null
        }
        Update: {
          created_at?: string
          description?: string | null
          extra_user_price_cents?: number
          features?: NonNullable<Json>
          id?: string
          is_active?: boolean
          max_accounts?: number | null
          max_hub_members?: number
          max_users?: number
          monthly_ai_messages?: number | null
          name?: string
          price_cents?: number
          slug?: string
          sort_order?: number
          yearly_price_cents?: number | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          asaas_subscription_id: string | null
          billing_cycle: string
          billing_type: string
          canceled_at: string | null
          coupon_code: string | null
          created_at: string
          current_period_end: string | null
          discount_amount_cents: number
          discount_percent: number
          grace_until: string | null
          id: string
          invoice_url: string | null
          is_beta: boolean
          last_payment_at: string | null
          next_due_date: string | null
          plan_id: string
          status: string
          trial_ends_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          asaas_subscription_id?: string | null
          billing_cycle?: string
          billing_type: string
          canceled_at?: string | null
          coupon_code?: string | null
          created_at?: string
          current_period_end?: string | null
          discount_amount_cents?: number
          discount_percent?: number
          grace_until?: string | null
          id?: string
          invoice_url?: string | null
          is_beta?: boolean
          last_payment_at?: string | null
          next_due_date?: string | null
          plan_id: string
          status?: string
          trial_ends_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          asaas_subscription_id?: string | null
          billing_cycle?: string
          billing_type?: string
          canceled_at?: string | null
          coupon_code?: string | null
          created_at?: string
          current_period_end?: string | null
          discount_amount_cents?: number
          discount_percent?: number
          grace_until?: string | null
          id?: string
          invoice_url?: string | null
          is_beta?: boolean
          last_payment_at?: string | null
          next_due_date?: string | null
          plan_id?: string
          status?: string
          trial_ends_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          cnpj: string | null
          company_id: string | null
          created_at: string | null
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cnpj?: string | null
          company_id?: string | null
          created_at?: string | null
          id?: string
          name: string
          user_id: string
        }
        Update: {
          cnpj?: string | null
          company_id?: string | null
          created_at?: string | null
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      system_notices: {
        Row: {
          body: string
          created_at: string
          id: string
          seen_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          seen_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          seen_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      transaction_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity: string
          entity_id: string | null
          id: string
          new_data: Json | null
          old_data: Json | null
          source: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity: string
          entity_id?: string | null
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          source?: string | null
          user_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity?: string
          entity_id?: string | null
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          source?: string | null
          user_id?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          attachment_url: string | null
          bank_account_id: string | null
          barcode: string | null
          card_terminal_id: string | null
          category: string
          client_id: string | null
          company_id: string | null
          competence_date: string
          contact_name: string | null
          created_at: string | null
          created_by_user_id: string | null
          credit_card_id: string | null
          description: string
          external_id: string | null
          id: string
          import_fingerprint: string | null
          installment_number: number | null
          installments: number | null
          installments_total: number | null
          is_internal_transfer: boolean | null
          is_reconciled: boolean | null
          liquidation_notes: string | null
          notes: string | null
          original_amount: number | null
          parent_id: string | null
          payment_date: string
          payment_method: string | null
          purchase_date_original: string | null
          series_id: string | null
          status: Database["public"]["Enums"]["transaction_status"]
          subcategory: string | null
          subcategory2: string | null
          supplier_id: string | null
          transfer_id: string | null
          type: Database["public"]["Enums"]["transaction_type"]
          user_id: string
          wallet_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          attachment_url?: string | null
          bank_account_id?: string | null
          barcode?: string | null
          card_terminal_id?: string | null
          category: string
          client_id?: string | null
          company_id?: string | null
          competence_date: string
          contact_name?: string | null
          created_at?: string | null
          created_by_user_id?: string | null
          credit_card_id?: string | null
          description: string
          external_id?: string | null
          id?: string
          import_fingerprint?: string | null
          installment_number?: number | null
          installments?: number | null
          installments_total?: number | null
          is_internal_transfer?: boolean | null
          is_reconciled?: boolean | null
          liquidation_notes?: string | null
          notes?: string | null
          original_amount?: number | null
          parent_id?: string | null
          payment_date: string
          payment_method?: string | null
          purchase_date_original?: string | null
          series_id?: string | null
          status: Database["public"]["Enums"]["transaction_status"]
          subcategory?: string | null
          subcategory2?: string | null
          supplier_id?: string | null
          transfer_id?: string | null
          type: Database["public"]["Enums"]["transaction_type"]
          user_id: string
          wallet_id?: string | null
        }
        Update: {
          amount?: number
          attachment_url?: string | null
          bank_account_id?: string | null
          barcode?: string | null
          card_terminal_id?: string | null
          category?: string
          client_id?: string | null
          company_id?: string | null
          competence_date?: string
          contact_name?: string | null
          created_at?: string | null
          created_by_user_id?: string | null
          credit_card_id?: string | null
          description?: string
          external_id?: string | null
          id?: string
          import_fingerprint?: string | null
          installment_number?: number | null
          installments?: number | null
          installments_total?: number | null
          is_internal_transfer?: boolean | null
          is_reconciled?: boolean | null
          liquidation_notes?: string | null
          notes?: string | null
          original_amount?: number | null
          parent_id?: string | null
          payment_date?: string
          payment_method?: string | null
          purchase_date_original?: string | null
          series_id?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
          subcategory?: string | null
          subcategory2?: string | null
          supplier_id?: string | null
          transfer_id?: string | null
          type?: Database["public"]["Enums"]["transaction_type"]
          user_id?: string
          wallet_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_card_terminal_id_fkey"
            columns: ["card_terminal_id"]
            isOneToOne: false
            referencedRelation: "card_terminals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_credit_card_id_fkey"
            columns: ["credit_card_id"]
            isOneToOne: false
            referencedRelation: "credit_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      wallets: {
        Row: {
          company_id: string | null
          created_at: string | null
          id: string
          initial_balance: number
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string | null
          id?: string
          initial_balance?: number
          name: string
          user_id: string
        }
        Update: {
          company_id?: string | null
          created_at?: string | null
          id?: string
          initial_balance?: number
          name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallets_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_active_owner: {
        Row: {
          active_owner_id: string
          member_user_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active_owner_id: string
          member_user_id: string
          updated_at?: string
        }
        Update: {
          active_owner_id?: string
          member_user_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      whatsapp_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          role?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      whatsapp_pending_actions: {
        Row: {
          action_type: string
          category_type: string
          context_company_id: string | null
          created_at: string
          expires_at: string
          id: string
          payload: NonNullable<Json>
          suggested_category_name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_type?: string
          category_type?: string
          context_company_id?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          payload?: NonNullable<Json>
          suggested_category_name: string
          user_id: string
        }
        Update: {
          action_type?: string
          category_type?: string
          context_company_id?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          payload?: NonNullable<Json>
          suggested_category_name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_pending_actions_context_company_id_fkey"
            columns: ["context_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_processed_messages: {
        Row: {
          created_at: string
          message_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          message_id: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          message_id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      workspace_member_permissions: {
        Row: {
          id: string
          resource_id: string
          resource_type: string
          workspace_member_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          resource_id: string
          resource_type: string
          workspace_member_id: string
        }
        Update: {
          id?: string
          resource_id?: string
          resource_type?: string
          workspace_member_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_member_permissions_workspace_member_id_fkey"
            columns: ["workspace_member_id"]
            isOneToOne: false
            referencedRelation: "workspace_members"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_members: {
        Row: {
          created_at: string
          created_by_hub: boolean
          email: string
          id: string
          member_name: string
          member_user_id: string
          owner_id: string
          role: string
          status: string
          workspace_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by_hub?: boolean
          email: string
          id?: string
          member_name?: string
          member_user_id: string
          owner_id: string
          role?: string
          status?: string
          workspace_id?: string | null
        }
        Update: {
          created_at?: string
          created_by_hub?: boolean
          email?: string
          id?: string
          member_name?: string
          member_user_id?: string
          owner_id?: string
          role?: string
          status?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "workspace_members_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          owner_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          owner_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      agenda_patient_my_appointments: {
        Row: {
          clinic_id: string | null
          dentist_id: string | null
          dentist_name: string | null
          dentist_specialty: string | null
          ends_at: string | null
          id: string | null
          patient_id: string | null
          procedure: string | null
          starts_at: string | null
          status: Database["public"]["Enums"]["agenda_appt_status"] | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "agenda_appointments_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "agenda_clinics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_appointments_dentist_id_fkey"
            columns: ["dentist_id"]
            isOneToOne: false
            referencedRelation: "agenda_dentists"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      accept_clinic_invite: {
        Args: {
          p_code: string
          p_cro: string
          p_email: string
          p_name: string
          p_password: string
          p_phone: string
        }
        Returns: Json
      }
      agenda_can_edit_dentist: {
        Args: { p_clinic: string; p_dentist: string }
        Returns: boolean
      }
      agenda_can_view_dentist: {
        Args: { p_clinic: string; p_dentist: string }
        Returns: boolean
      }
      agenda_member_of: {
        Args: { p_clinic: string }
        Returns: {
          active: boolean
          allowed_dentists: string[] | null
          clinic_id: string
          created_at: string
          dentist_id: string | null
          id: string
          patient_id: string | null
          role: Database["public"]["Enums"]["agenda_member_role"]
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "agenda_clinic_members"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      check_eva_subscriber_by_email: { Args: { _email: string }; Returns: Json }
      compute_cycle_key: { Args: { payment_date: string }; Returns: string }
      enforce_subscription_delinquency: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_account_balance: {
        Args: { account_id_param: string }
        Returns: number
      }
      get_account_prior_balance: {
        Args: {
          account_id_param: string
          account_type_param: string
          date_from: string
        }
        Returns: number
      }
      get_accounts_paid_delta: {
        Args: { bank_ids: string[]; wallet_ids: string[] }
        Returns: number
      }
      get_eva_pricing_by_email: { Args: { _email: string }; Returns: Json }
      get_hub_owner_profile: {
        Args: { _owner_id: string }
        Returns: {
          avatar_url: string
          full_name: string
          id: string
        }[]
      }
      get_pending_invitation_owner_name: {
        Args: { _owner_id: string }
        Returns: string
      }
      get_public_tables: {
        Args: Record<PropertyKey, never>
        Returns: {
          table_name: string
        }[]
      }
      has_active_subscription: { Args: { _uid: string }; Returns: boolean }
      hub_member_can_see: {
        Args: {
          _member_uid: string
          _owner_uid: string
          _resource_id: string
          _resource_type: string
        }
        Returns: boolean
      }
      hub_member_can_see_company: {
        Args: { _company_id: string; _member_uid: string; _owner_uid: string }
        Returns: boolean
      }
      hub_member_role: {
        Args: { _member_uid: string; _owner_uid: string }
        Returns: string
      }
      increment_ai_usage: { Args: { _uid: string }; Returns: number }
      is_hub_member: {
        Args: { _member_uid: string; _owner_uid: string }
        Returns: boolean
      }
      is_hub_member_writer: {
        Args: { _member_uid: string; _owner_uid: string }
        Returns: boolean
      }
      list_tables: {
        Args: Record<PropertyKey, never>
        Returns: {
          table_name: string
        }[]
      }
      log_import_batch: {
        Args: { _count: number; _label: string; _owner: string; _total: number }
        Returns: undefined
      }
      lookup_clinic_invite: {
        Args: { p_code?: string; p_email?: string }
        Returns: Json
      }
      owns_clinic_user: { Args: { _cid: string }; Returns: boolean }
      purge_old_hub_audit_log: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      subscription_access_ok: { Args: { _uid: string }; Returns: boolean }
    }
    Enums: {
      account_type: "Conta Corrente" | "Poupança"
      agenda_appt_kind: "consulta" | "retorno" | "encaixe"
      agenda_appt_status:
        | "agendado"
        | "confirmado"
        | "recepcao"
        | "atendimento"
        | "concluido"
        | "faltou"
        | "cancelado"
      agenda_block_kind:
        | "bloqueio"
        | "folga"
        | "feriado"
        | "intervalo"
        | "manutencao"
      agenda_block_scope: "clinic" | "dentist" | "chair"
      agenda_member_role: "admin" | "dentist" | "reception" | "patient"
      bank_account_type: "Conta Corrente" | "Poupança"
      recurring_frequency: "monthly" | "weekly" | "yearly"
      transaction_status: "Pendente" | "Pago"
      transaction_type: "receita" | "despesa"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      account_type: ["Conta Corrente", "Poupança"],
      agenda_appt_kind: ["consulta", "retorno", "encaixe"],
      agenda_appt_status: [
        "agendado",
        "confirmado",
        "recepcao",
        "atendimento",
        "concluido",
        "faltou",
        "cancelado",
      ],
      agenda_block_kind: [
        "bloqueio",
        "folga",
        "feriado",
        "intervalo",
        "manutencao",
      ],
      agenda_block_scope: ["clinic", "dentist", "chair"],
      agenda_member_role: ["admin", "dentist", "reception", "patient"],
      bank_account_type: ["Conta Corrente", "Poupança"],
      recurring_frequency: ["monthly", "weekly", "yearly"],
      transaction_status: ["Pendente", "Pago"],
      transaction_type: ["receita", "despesa"],
    },
  },
} as const
