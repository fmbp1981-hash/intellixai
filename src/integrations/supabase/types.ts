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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      assessments: {
        Row: {
          id: string
          lead_id: string
          created_at: string
          versao: string
          respostas: Json
          score: number
          score_detalhe: Json
          recomendacoes: Json
          trilha: Database["public"]["Enums"]["discovery_trilha"] | null
        }
        Insert: {
          id?: string
          lead_id: string
          created_at?: string
          versao: string
          respostas: Json
          score: number
          score_detalhe?: Json
          recomendacoes?: Json
          trilha?: Database["public"]["Enums"]["discovery_trilha"] | null
        }
        Update: {
          id?: string
          lead_id?: string
          created_at?: string
          versao?: string
          respostas?: Json
          score?: number
          score_detalhe?: Json
          recomendacoes?: Json
          trilha?: Database["public"]["Enums"]["discovery_trilha"] | null
        }
        Relationships: [
          {
            foreignKeyName: "assessments_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_admins: {
        Row: {
          user_id: string
          created_at: string
        }
        Insert: {
          user_id: string
          created_at?: string
        }
        Update: {
          user_id?: string
          created_at?: string
        }
        Relationships: []
      }
      lead_events: {
        Row: {
          id: number
          lead_id: string
          created_at: string
          tipo: string
          canal: string | null
          ator: string | null
          payload: Json
        }
        Insert: {
          id?: number
          lead_id: string
          created_at?: string
          tipo: string
          canal?: string | null
          ator?: string | null
          payload?: Json
        }
        Update: {
          id?: number
          lead_id?: string
          created_at?: string
          tipo?: string
          canal?: string | null
          ator?: string | null
          payload?: Json
        }
        Relationships: [
          {
            foreignKeyName: "lead_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          formulario: string
          pagina_origem: string | null
          cliente_desde: string | null
          id: string
          created_at: string
          updated_at: string
          nome: string
          email: string | null
          whatsapp: string
          cargo: string | null
          empresa: string | null
          segmento: string | null
          tamanho_empresa: string | null
          faturamento_faixa: string | null
          tipo_operacao: string | null
          status: Database["public"]["Enums"]["lead_status"]
          temperatura: Database["public"]["Enums"]["lead_temperatura"] | null
          score: number | null
          trilha: Database["public"]["Enums"]["discovery_trilha"] | null
          solucoes_recomendadas: string[]
          responsavel: string | null
          proxima_acao: string | null
          proxima_acao_em: string | null
          motivo_perda: string | null
          origem: string | null
          utm_source: string | null
          utm_medium: string | null
          utm_campaign: string | null
          consent_lgpd: boolean
          consent_at: string | null
          consent_versao: string | null
          opt_in_whatsapp: boolean
          anonimizado_em: string | null
        }
        Insert: {
          formulario?: string
          pagina_origem?: string | null
          cliente_desde?: string | null
          id?: string
          created_at?: string
          updated_at?: string
          nome: string
          email?: string | null
          whatsapp: string
          cargo?: string | null
          empresa?: string | null
          segmento?: string | null
          tamanho_empresa?: string | null
          faturamento_faixa?: string | null
          tipo_operacao?: string | null
          status?: Database["public"]["Enums"]["lead_status"]
          temperatura?: Database["public"]["Enums"]["lead_temperatura"] | null
          score?: number | null
          trilha?: Database["public"]["Enums"]["discovery_trilha"] | null
          solucoes_recomendadas?: string[]
          responsavel?: string | null
          proxima_acao?: string | null
          proxima_acao_em?: string | null
          motivo_perda?: string | null
          origem?: string | null
          utm_source?: string | null
          utm_medium?: string | null
          utm_campaign?: string | null
          consent_lgpd?: boolean
          consent_at?: string | null
          consent_versao?: string | null
          opt_in_whatsapp?: boolean
          anonimizado_em?: string | null
        }
        Update: {
          formulario?: string
          pagina_origem?: string | null
          cliente_desde?: string | null
          id?: string
          created_at?: string
          updated_at?: string
          nome?: string
          email?: string | null
          whatsapp?: string
          cargo?: string | null
          empresa?: string | null
          segmento?: string | null
          tamanho_empresa?: string | null
          faturamento_faixa?: string | null
          tipo_operacao?: string | null
          status?: Database["public"]["Enums"]["lead_status"]
          temperatura?: Database["public"]["Enums"]["lead_temperatura"] | null
          score?: number | null
          trilha?: Database["public"]["Enums"]["discovery_trilha"] | null
          solucoes_recomendadas?: string[]
          responsavel?: string | null
          proxima_acao?: string | null
          proxima_acao_em?: string | null
          motivo_perda?: string | null
          origem?: string | null
          utm_source?: string | null
          utm_medium?: string | null
          utm_campaign?: string | null
          consent_lgpd?: boolean
          consent_at?: string | null
          consent_versao?: string | null
          opt_in_whatsapp?: boolean
          anonimizado_em?: string | null
        }
        Relationships: []
      }
      meetings: {
        Row: {
          id: string
          lead_id: string
          created_at: string
          updated_at: string
          tipo: Database["public"]["Enums"]["meeting_tipo"]
          status: Database["public"]["Enums"]["meeting_status"]
          inicio: string
          duracao_min: number
          link: string | null
          external_event_id: string | null
          notas: string | null
        }
        Insert: {
          id?: string
          lead_id: string
          created_at?: string
          updated_at?: string
          tipo?: Database["public"]["Enums"]["meeting_tipo"]
          status?: Database["public"]["Enums"]["meeting_status"]
          inicio: string
          duracao_min?: number
          link?: string | null
          external_event_id?: string | null
          notas?: string | null
        }
        Update: {
          id?: string
          lead_id?: string
          created_at?: string
          updated_at?: string
          tipo?: Database["public"]["Enums"]["meeting_tipo"]
          status?: Database["public"]["Enums"]["meeting_status"]
          inicio?: string
          duracao_min?: number
          link?: string | null
          external_event_id?: string | null
          notas?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "meetings_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      proposals: {
        Row: {
          id: string
          lead_id: string
          created_at: string
          updated_at: string
          status: Database["public"]["Enums"]["proposal_status"]
          solucoes: string[]
          implantacao_centavos: number | null
          recorrencia_centavos: number | null
          link: string | null
          enviada_em: string | null
          valida_ate: string | null
          observacoes: string | null
        }
        Insert: {
          id?: string
          lead_id: string
          created_at?: string
          updated_at?: string
          status?: Database["public"]["Enums"]["proposal_status"]
          solucoes?: string[]
          implantacao_centavos?: number | null
          recorrencia_centavos?: number | null
          link?: string | null
          enviada_em?: string | null
          valida_ate?: string | null
          observacoes?: string | null
        }
        Update: {
          id?: string
          lead_id?: string
          created_at?: string
          updated_at?: string
          status?: Database["public"]["Enums"]["proposal_status"]
          solucoes?: string[]
          implantacao_centavos?: number | null
          recorrencia_centavos?: number | null
          link?: string | null
          enviada_em?: string | null
          valida_ate?: string | null
          observacoes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proposals_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      requirement_maps: {
        Row: {
          id: string
          lead_id: string
          meeting_id: string | null
          created_at: string
          updated_at: string
          solucao: string
          respostas: Json
          escopo_resumo: string | null
          concluido: boolean
        }
        Insert: {
          id?: string
          lead_id: string
          meeting_id?: string | null
          created_at?: string
          updated_at?: string
          solucao: string
          respostas?: Json
          escopo_resumo?: string | null
          concluido?: boolean
        }
        Update: {
          id?: string
          lead_id?: string
          meeting_id?: string | null
          created_at?: string
          updated_at?: string
          solucao?: string
          respostas?: Json
          escopo_resumo?: string | null
          concluido?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "requirement_maps_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          author: string | null
          category: string | null
          content: string
          cover_image: string | null
          created_at: string
          excerpt: string
          id: string
          published: boolean | null
          published_at: string | null
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          author?: string | null
          category?: string | null
          content: string
          cover_image?: string | null
          created_at?: string
          excerpt: string
          id?: string
          published?: boolean | null
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          author?: string | null
          category?: string | null
          content?: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string
          id?: string
          published?: boolean | null
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      crm_clientes: {
        Row: {
          id: string | null
          nome: string | null
          email: string | null
          whatsapp: string | null
          empresa: string | null
          cargo: string | null
          segmento: string | null
          solucoes_recomendadas: string[] | null
          responsavel: string | null
          cliente_desde: string | null
        }
        Relationships: []
      }
      crm_funil: {
        Row: {
          status: Database["public"]["Enums"]["lead_status"] | null
          total: number | null
          score_medio: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      anonymize_lead: { Args: { p_lead_id: string }; Returns: undefined }
      is_crm_admin: { Args: never; Returns: boolean }
    }
    Enums: {
      discovery_trilha: "completo" | "segmentado" | "simplificado"
      lead_status:
        | "novo"
        | "assessment_concluido"
        | "contato_iniciado"
        | "reuniao_agendada"
        | "requisitos_mapeados"
        | "proposta_enviada"
        | "negociacao"
        | "ganho"
        | "perdido"
        | "desqualificado"
        | "nutricao"
      lead_temperatura: "quente" | "morno" | "frio"
      meeting_status: "agendada" | "confirmada" | "realizada" | "no_show" | "cancelada" | "reagendada"
      meeting_tipo: "discovery" | "requisitos" | "apresentacao_proposta" | "kickoff"
      proposal_status: "rascunho" | "enviada" | "aceita" | "recusada" | "expirada"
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
