// Generated from the live schema by `npm run db:types` (scripts/db-types.mjs). Seeded from V1 plus the
// 20261127000000_v2_hardening columns until the first regeneration. Do not edit by hand after that.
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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      automation_logs: {
        Row: {
          created_at: string
          id: number
          job_id: string | null
          level: string
          message: string
          workflow: string
        }
        Insert: {
          created_at?: string
          id?: never
          job_id?: string | null
          level: string
          message: string
          workflow: string
        }
        Update: {
          created_at?: string
          id?: never
          job_id?: string | null
          level?: string
          message?: string
          workflow?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          content: string
          cost_usd: number
          created_at: string
          id: number
          input_tokens: number
          output_tokens: number
          role: string
          session_id: string
        }
        Insert: {
          content: string
          cost_usd?: number
          created_at?: string
          id?: never
          input_tokens?: number
          output_tokens?: number
          role: string
          session_id: string
        }
        Update: {
          content?: string
          cost_usd?: number
          created_at?: string
          id?: never
          input_tokens?: number
          output_tokens?: number
          role?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_sessions: {
        Row: {
          created_at: string
          handoff_requested: boolean
          id: string
          ip_hash: string | null
          last_active_at: string
          message_count: number
        }
        Insert: {
          created_at?: string
          handoff_requested?: boolean
          id: string
          ip_hash?: string | null
          last_active_at?: string
          message_count?: number
        }
        Update: {
          created_at?: string
          handoff_requested?: boolean
          id?: string
          ip_hash?: string | null
          last_active_at?: string
          message_count?: number
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          idempotency_key: string | null
          budget: string
          company: string
          created_at: string
          discovery_call: boolean
          email: string
          id: string
          ip_hash: string | null
          message: string
          name: string
          preferred_times: string
          service: string
          status: string
        }
        Insert: {
          idempotency_key?: string | null
          budget?: string
          company?: string
          created_at?: string
          discovery_call?: boolean
          email: string
          id?: string
          ip_hash?: string | null
          message: string
          name: string
          preferred_times?: string
          service?: string
          status?: string
        }
        Update: {
          idempotency_key?: string | null
          budget?: string
          company?: string
          created_at?: string
          discovery_call?: boolean
          email?: string
          id?: string
          ip_hash?: string | null
          message?: string
          name?: string
          preferred_times?: string
          service?: string
          status?: string
        }
        Relationships: []
      }
      data_requests: {
        Row: {
          idempotency_key: string | null
          created_at: string
          email: string
          id: string
          ip_hash: string | null
          kind: string
          status: string
        }
        Insert: {
          idempotency_key?: string | null
          created_at?: string
          email: string
          id?: string
          ip_hash?: string | null
          kind: string
          status?: string
        }
        Update: {
          idempotency_key?: string | null
          created_at?: string
          email?: string
          id?: string
          ip_hash?: string | null
          kind?: string
          status?: string
        }
        Relationships: []
      }
      kb_chunks: {
        Row: {
          content: string
          embedding: string
          fts: unknown
          id: number
          source: string
          source_id: string
          title: string
          updated_at: string
        }
        Insert: {
          content: string
          embedding: string
          fts?: unknown
          id?: never
          source: string
          source_id: string
          title?: string
          updated_at?: string
        }
        Update: {
          content?: string
          embedding?: string
          fts?: unknown
          id?: never
          source?: string
          source_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          idempotency_key: string | null
          company: string
          created_at: string
          email: string | null
          id: string
          kind: string
          name: string
          preferred_times: string
          session_id: string | null
          source: string
          status: string
          summary: string
        }
        Insert: {
          idempotency_key?: string | null
          company?: string
          created_at?: string
          email?: string | null
          id?: string
          kind: string
          name?: string
          preferred_times?: string
          session_id?: string | null
          source: string
          status?: string
          summary?: string
        }
        Update: {
          idempotency_key?: string | null
          company?: string
          created_at?: string
          email?: string | null
          id?: string
          kind?: string
          name?: string
          preferred_times?: string
          session_id?: string | null
          source?: string
          status?: string
          summary?: string
        }
        Relationships: [
          {
            foreignKeyName: "leads_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_subscribers: {
        Row: {
          confirmed_at: string | null
          created_at: string
          email: string
          id: string
          ip_hash: string | null
          status: string
          token_expires_at: string | null
          token_hash: string | null
          unsubscribed_at: string | null
        }
        Insert: {
          confirmed_at?: string | null
          created_at?: string
          email: string
          id?: string
          ip_hash?: string | null
          status?: string
          token_expires_at?: string | null
          token_hash?: string | null
          unsubscribed_at?: string | null
        }
        Update: {
          confirmed_at?: string | null
          created_at?: string
          email?: string
          id?: string
          ip_hash?: string | null
          status?: string
          token_expires_at?: string | null
          token_hash?: string | null
          unsubscribed_at?: string | null
        }
        Relationships: []
      }
      outbox: {
        Row: {
          attempts: number
          created_at: string
          entity_id: string
          id: string
          kind: string
          last_error: string | null
          locked_at: string | null
          next_attempt_at: string
          payload: Json
          processed_at: string | null
          status: string
        }
        Insert: {
          attempts?: number
          created_at?: string
          entity_id: string
          id?: string
          kind: string
          last_error?: string | null
          locked_at?: string | null
          next_attempt_at?: string
          payload?: Json
          processed_at?: string | null
          status?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          entity_id?: string
          id?: string
          kind?: string
          last_error?: string | null
          locked_at?: string | null
          next_attempt_at?: string
          payload?: Json
          processed_at?: string | null
          status?: string
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          hits: number
          key: string
          window_start: string
        }
        Insert: {
          hits?: number
          key: string
          window_start: string
        }
        Update: {
          hits?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      chat_spend_today: { Args: never; Returns: number }
      claim_jobs: {
        Args: { p_kinds?: string[]; p_limit?: number }
        Returns: {
          attempts: number
          entity: Json
          job_id: string
          kind: string
          payload: Json
        }[]
      }
      complete_job: {
        Args: { p_error?: string; p_job_id: string; p_ok: boolean }
        Returns: string
      }
      confirm_newsletter: { Args: { p_token: string }; Returns: boolean }
      erase_personal_data: { Args: { p_email: string }; Returns: Json }
      match_kb_chunks: {
        Args: { p_count?: number; p_embedding: string; p_query: string }
        Returns: {
          content: string
          id: number
          score: number
          source: string
          title: string
        }[]
      }
      purge_expired: { Args: never; Returns: undefined }
      queue_health: {
        Args: { p_since: string }
        Returns: {
          attempts: number
          created_at: string
          job_id: string
          kind: string
          last_error: string
          status: string
        }[]
      }
      request_newsletter_confirmation: {
        Args: { p_email: string; p_ip_hash: string; p_token: string }
        Returns: undefined
      }
      rl_hit: {
        Args: { p_key: string; p_max: number; p_window_seconds: number }
        Returns: boolean
      }
      unsubscribe_newsletter: { Args: { p_id: string }; Returns: boolean }
      weekly_digest: { Args: never; Returns: Json }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
