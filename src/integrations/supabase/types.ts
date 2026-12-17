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
          created_at: string
          id: string
          lead_id: string
          recomendacoes: NonNullable<Json>
          respostas: NonNullable<Json>
          score: number
          score_detalhe: NonNullable<Json>
          trilha: Database["public"]["Enums"]["discovery_trilha"] | null
          versao: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lead_id: string
          recomendacoes?: NonNullable<Json>
          respostas: NonNullable<Json>
          score: number
          score_detalhe?: NonNullable<Json>
          trilha?: Database["public"]["Enums"]["discovery_trilha"] | null
          versao: string
        }
        Update: {
          created_at?: string
          id?: string
          lead_id?: string
          recomendacoes?: NonNullable<Json>
          respostas?: NonNullable<Json>
          score?: number
          score_detalhe?: NonNullable<Json>
          trilha?: Database["public"]["Enums"]["discovery_trilha"] | null
          versao?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessments_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "crm_clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessments_lead_id_fkey"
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
        ComputedFields: never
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
      crm_admins: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      lead_events: {
        Row: {
          ator: string | null
          canal: string | null
          created_at: string
          id: number
          lead_id: string
          payload: NonNullable<Json>
          tipo: string
        }
        ComputedFields: never
        Insert: {
          ator?: string | null
          canal?: string | null
          created_at?: string
          id?: never
          lead_id: string
          payload?: NonNullable<Json>
          tipo: string
        }
        Update: {
          ator?: string | null
          canal?: string | null
          created_at?: string
          id?: never
          lead_id?: string
          payload?: NonNullable<Json>
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "crm_clientes"
            referencedColumns: ["id"]
          },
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
          anonimizado_em: string | null
          cargo: string | null
          cliente_desde: string | null
          consent_at: string | null
          consent_lgpd: boolean
          consent_versao: string | null
          created_at: string
          email: string | null
          empresa: string | null
          faturamento_faixa: string | null
          formulario: string
          id: string
          motivo_perda: string | null
          nome: string
          opt_in_whatsapp: boolean
          origem: string | null
          pagina_origem: string | null
          proxima_acao: string | null
          proxima_acao_em: string | null
          responsavel: string | null
          score: number | null
          segmento: string | null
          solucoes_recomendadas: string[]
          status: Database["public"]["Enums"]["lead_status"]
          tamanho_empresa: string | null
          temperatura: Database["public"]["Enums"]["lead_temperatura"] | null
          tipo_operacao: string | null
          trilha: Database["public"]["Enums"]["discovery_trilha"] | null
          updated_at: string
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          anonimizado_em?: string | null
          cargo?: string | null
          cliente_desde?: string | null
          consent_at?: string | null
          consent_lgpd?: boolean
          consent_versao?: string | null
          created_at?: string
          email?: string | null
          empresa?: string | null
          faturamento_faixa?: string | null
          formulario?: string
          id?: string
          motivo_perda?: string | null
          nome: string
          opt_in_whatsapp?: boolean
          origem?: string | null
          pagina_origem?: string | null
          proxima_acao?: string | null
          proxima_acao_em?: string | null
          responsavel?: string | null
          score?: number | null
          segmento?: string | null
          solucoes_recomendadas?: string[]
          status?: Database["public"]["Enums"]["lead_status"]
          tamanho_empresa?: string | null
          temperatura?: Database["public"]["Enums"]["lead_temperatura"] | null
          tipo_operacao?: string | null
          trilha?: Database["public"]["Enums"]["discovery_trilha"] | null
          updated_at?: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          whatsapp: string
        }
        Update: {
          anonimizado_em?: string | null
          cargo?: string | null
          cliente_desde?: string | null
          consent_at?: string | null
          consent_lgpd?: boolean
          consent_versao?: string | null
          created_at?: string
          email?: string | null
          empresa?: string | null
          faturamento_faixa?: string | null
          formulario?: string
          id?: string
          motivo_perda?: string | null
          nome?: string
          opt_in_whatsapp?: boolean
          origem?: string | null
          pagina_origem?: string | null
          proxima_acao?: string | null
          proxima_acao_em?: string | null
          responsavel?: string | null
          score?: number | null
          segmento?: string | null
          solucoes_recomendadas?: string[]
          status?: Database["public"]["Enums"]["lead_status"]
          tamanho_empresa?: string | null
          temperatura?: Database["public"]["Enums"]["lead_temperatura"] | null
          tipo_operacao?: string | null
          trilha?: Database["public"]["Enums"]["discovery_trilha"] | null
          updated_at?: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          whatsapp?: string
        }
        Relationships: []
      }
      meetings: {
        Row: {
          created_at: string
          duracao_min: number
          external_event_id: string | null
          id: string
          inicio: string
          lead_id: string
          link: string | null
          notas: string | null
          status: Database["public"]["Enums"]["meeting_status"]
          tipo: Database["public"]["Enums"]["meeting_tipo"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duracao_min?: number
          external_event_id?: string | null
          id?: string
          inicio: string
          lead_id: string
          link?: string | null
          notas?: string | null
          status?: Database["public"]["Enums"]["meeting_status"]
          tipo?: Database["public"]["Enums"]["meeting_tipo"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          duracao_min?: number
          external_event_id?: string | null
          id?: string
          inicio?: string
          lead_id?: string
          link?: string | null
          notas?: string | null
          status?: Database["public"]["Enums"]["meeting_status"]
          tipo?: Database["public"]["Enums"]["meeting_tipo"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "meetings_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "crm_clientes"
            referencedColumns: ["id"]
          },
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
          created_at: string
          enviada_em: string | null
          id: string
          implantacao_centavos: number | null
          lead_id: string
          link: string | null
          observacoes: string | null
          recorrencia_centavos: number | null
          solucoes: string[]
          status: Database["public"]["Enums"]["proposal_status"]
          updated_at: string
          valida_ate: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enviada_em?: string | null
          id?: string
          implantacao_centavos?: number | null
          lead_id: string
          link?: string | null
          observacoes?: string | null
          recorrencia_centavos?: number | null
          solucoes?: string[]
          status?: Database["public"]["Enums"]["proposal_status"]
          updated_at?: string
          valida_ate?: string | null
        }
        Update: {
          created_at?: string
          enviada_em?: string | null
          id?: string
          implantacao_centavos?: number | null
          lead_id?: string
          link?: string | null
          observacoes?: string | null
          recorrencia_centavos?: number | null
          solucoes?: string[]
          status?: Database["public"]["Enums"]["proposal_status"]
          updated_at?: string
          valida_ate?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proposals_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "crm_clientes"
            referencedColumns: ["id"]
          },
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
          concluido: boolean
          created_at: string
          escopo_resumo: string | null
          id: string
          lead_id: string
          meeting_id: string | null
          respostas: NonNullable<Json>
          solucao: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          concluido?: boolean
          created_at?: string
          escopo_resumo?: string | null
          id?: string
          lead_id: string
          meeting_id?: string | null
          respostas?: NonNullable<Json>
          solucao: string
          updated_at?: string
        }
        Update: {
          concluido?: boolean
          created_at?: string
          escopo_resumo?: string | null
          id?: string
          lead_id?: string
          meeting_id?: string | null
          respostas?: NonNullable<Json>
          solucao?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "requirement_maps_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "crm_clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requirement_maps_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requirement_maps_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "meetings"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      crm_clientes: {
        Row: {
          cargo: string | null
          cliente_desde: string | null
          email: string | null
          empresa: string | null
          id: string | null
          nome: string | null
          responsavel: string | null
          segmento: string | null
          solucoes_recomendadas: string[] | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          cargo?: string | null
          cliente_desde?: string | null
          email?: string | null
          empresa?: string | null
          id?: string | null
          nome?: string | null
          responsavel?: string | null
          segmento?: string | null
          solucoes_recomendadas?: string[] | null
          whatsapp?: string | null
        }
        Update: {
          cargo?: string | null
          cliente_desde?: string | null
          email?: string | null
          empresa?: string | null
          id?: string | null
          nome?: string | null
          responsavel?: string | null
          segmento?: string | null
          solucoes_recomendadas?: string[] | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      crm_funil: {
        Row: {
          score_medio: number | null
          status: Database["public"]["Enums"]["lead_status"] | null
          total: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      anonymize_lead: { Args: { p_lead_id: string }; Returns: undefined }
      is_crm_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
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
      meeting_status:
        | "agendada"
        | "confirmada"
        | "realizada"
        | "no_show"
        | "cancelada"
        | "reagendada"
      meeting_tipo:
        | "discovery"
        | "requisitos"
        | "apresentacao_proposta"
        | "kickoff"
      proposal_status:
        | "rascunho"
        | "enviada"
        | "aceita"
        | "recusada"
        | "expirada"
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
      discovery_trilha: ["completo", "segmentado", "simplificado"],
      lead_status: [
        "novo",
        "assessment_concluido",
        "contato_iniciado",
        "reuniao_agendada",
        "requisitos_mapeados",
        "proposta_enviada",
        "negociacao",
        "ganho",
        "perdido",
        "desqualificado",
        "nutricao",
      ],
      lead_temperatura: ["quente", "morno", "frio"],
      meeting_status: [
        "agendada",
        "confirmada",
        "realizada",
        "no_show",
        "cancelada",
        "reagendada",
      ],
      meeting_tipo: [
        "discovery",
        "requisitos",
        "apresentacao_proposta",
        "kickoff",
      ],
      proposal_status: [
        "rascunho",
        "enviada",
        "aceita",
        "recusada",
        "expirada",
      ],
    },
  },
} as const
