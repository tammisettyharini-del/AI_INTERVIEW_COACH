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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      answers: {
        Row: {
          clarity_reason: string | null
          clarity_score: number | null
          confidence_reason: string | null
          confidence_score: number | null
          created_at: string
          feedback_helpful: boolean | null
          filler_reason: string | null
          filler_score: number | null
          filler_word_count: number | null
          filler_word_list: Json | null
          id: string
          model_answer: string | null
          pro_tip: string | null
          question_id: string
          recording_duration_seconds: number | null
          relevance_reason: string | null
          relevance_score: number | null
          session_id: string
          transcript: string | null
          user_id: string
          what_did_well: string | null
          what_to_improve: string | null
        }
        Insert: {
          clarity_reason?: string | null
          clarity_score?: number | null
          confidence_reason?: string | null
          confidence_score?: number | null
          created_at?: string
          feedback_helpful?: boolean | null
          filler_reason?: string | null
          filler_score?: number | null
          filler_word_count?: number | null
          filler_word_list?: Json | null
          id?: string
          model_answer?: string | null
          pro_tip?: string | null
          question_id: string
          recording_duration_seconds?: number | null
          relevance_reason?: string | null
          relevance_score?: number | null
          session_id: string
          transcript?: string | null
          user_id: string
          what_did_well?: string | null
          what_to_improve?: string | null
        }
        Update: {
          clarity_reason?: string | null
          clarity_score?: number | null
          confidence_reason?: string | null
          confidence_score?: number | null
          created_at?: string
          feedback_helpful?: boolean | null
          filler_reason?: string | null
          filler_score?: number | null
          filler_word_count?: number | null
          filler_word_list?: Json | null
          id?: string
          model_answer?: string | null
          pro_tip?: string | null
          question_id?: string
          recording_duration_seconds?: number | null
          relevance_reason?: string | null
          relevance_score?: number | null
          session_id?: string
          transcript?: string | null
          user_id?: string
          what_did_well?: string | null
          what_to_improve?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "answers_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          primary_goal: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id: string
          primary_goal?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          primary_goal?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      questions: {
        Row: {
          category: string
          created_at: string
          difficulty: string
          hint: string | null
          id: string
          is_active: boolean
          job_type: string
          text: string
        }
        Insert: {
          category: string
          created_at?: string
          difficulty?: string
          hint?: string | null
          id?: string
          is_active?: boolean
          job_type?: string
          text: string
        }
        Update: {
          category?: string
          created_at?: string
          difficulty?: string
          hint?: string | null
          id?: string
          is_active?: boolean
          job_type?: string
          text?: string
        }
        Relationships: []
      }
      sessions: {
        Row: {
          avg_clarity: number | null
          avg_confidence: number | null
          avg_filler: number | null
          avg_relevance: number | null
          completed_at: string | null
          id: string
          mode: string
          question_count: number
          started_at: string
          status: string
          user_id: string
        }
        Insert: {
          avg_clarity?: number | null
          avg_confidence?: number | null
          avg_filler?: number | null
          avg_relevance?: number | null
          completed_at?: string | null
          id?: string
          mode?: string
          question_count?: number
          started_at?: string
          status?: string
          user_id: string
        }
        Update: {
          avg_clarity?: number | null
          avg_confidence?: number | null
          avg_filler?: number | null
          avg_relevance?: number | null
          completed_at?: string | null
          id?: string
          mode?: string
          question_count?: number
          started_at?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
