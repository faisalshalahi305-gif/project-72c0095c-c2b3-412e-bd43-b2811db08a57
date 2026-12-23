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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      attempts: {
        Row: {
          answers: NonNullable<Json>
          created_at: string
          finished: boolean
          id: string
          owner_id: string
          question_times: NonNullable<Json>
          questions: NonNullable<Json>
          score: number
          slot: number | null
          title: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          created_at?: string
          finished?: boolean
          id?: string
          owner_id: string
          question_times?: NonNullable<Json>
          questions: NonNullable<Json>
          score?: number
          slot?: number | null
          title: string
        }
        Update: {
          answers?: NonNullable<Json>
          created_at?: string
          finished?: boolean
          id?: string
          owner_id?: string
          question_times?: NonNullable<Json>
          questions?: NonNullable<Json>
          score?: number
          slot?: number | null
          title?: string
        }
        Relationships: []
      }
      book_rules: {
        Row: {
          approved: boolean
          book_path: string
          content: string
          created_at: string
          example: string
          example_answer: number | null
          example_expression: string
          id: string
          kind: string
          lesson: number
          number: number
          owner_id: string | null
          page: number
          solution: string
          template: Json | null
          title: string
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          book_path?: string
          content: string
          created_at?: string
          example?: string
          example_answer?: number | null
          example_expression?: string
          id?: string
          kind?: string
          lesson?: number
          number: number
          owner_id?: string | null
          page: number
          solution?: string
          template?: Json | null
          title: string
        }
        Update: {
          approved?: boolean
          book_path?: string
          content?: string
          created_at?: string
          example?: string
          example_answer?: number | null
          example_expression?: string
          id?: string
          kind?: string
          lesson?: number
          number?: number
          owner_id?: string | null
          page?: number
          solution?: string
          template?: Json | null
          title?: string
        }
        Relationships: []
      }
      books: {
        Row: {
          created_at: string
          id: string
          owner_id: string
          pages: number
          path: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          owner_id: string
          pages: number
          path: string
          title: string
        }
        Update: {
          created_at?: string
          id?: string
          owner_id?: string
          pages?: number
          path?: string
          title?: string
        }
        Relationships: []
      }
      exam_defaults: {
        Row: {
          first_rule: number
          last_rule: number
          question_count: number
          slot: number
        }
        ComputedFields: never
        Insert: {
          first_rule?: number
          last_rule?: number
          question_count?: number
          slot: number
        }
        Update: {
          first_rule?: number
          last_rule?: number
          question_count?: number
          slot?: number
        }
        Relationships: []
      }
      exam_settings: {
        Row: {
          first_rule: number
          last_rule: number
          owner_id: string
          question_count: number
          questions_per_rule: number | null
          rule_count: number | null
          slot: number
        }
        ComputedFields: never
        Insert: {
          first_rule: number
          last_rule: number
          owner_id: string
          question_count?: number
          questions_per_rule?: number | null
          rule_count?: number | null
          slot: number
        }
        Update: {
          first_rule?: number
          last_rule?: number
          owner_id?: string
          question_count?: number
          questions_per_rule?: number | null
          rule_count?: number | null
          slot?: number
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          owner_id: string
          question: NonNullable<Json>
          question_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          owner_id: string
          question: NonNullable<Json>
          question_id: string
        }
        Update: {
          created_at?: string
          owner_id?: string
          question?: NonNullable<Json>
          question_id?: string
        }
        Relationships: []
      }
      rule_reviews: {
        Row: {
          approved: boolean
          content: string
          example: string
          kind: string
          owner_id: string
          rule_id: string
          solution: string
          title: string
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          content: string
          example: string
          kind: string
          owner_id: string
          rule_id: string
          solution: string
          title: string
        }
        Update: {
          approved?: boolean
          content?: string
          example?: string
          kind?: string
          owner_id?: string
          rule_id?: string
          solution?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "rule_reviews_rule_id_fkey"
            columns: ["rule_id"]
            isOneToOne: false
            referencedRelation: "book_rules"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      find_seen_training_questions: {
        Args: { p_texts: string[] }
        Returns: Json
      }
      get_training_insights: { Args: Record<PropertyKey, never>; Returns: Json }
      record_question_progress: {
        Args: {
          p_answer?: number
          p_attempt_id: string
          p_question_id: string
          p_seconds?: number
        }
        Returns: Json
      }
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
