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
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: number
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: never
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: never
        }
        Relationships: []
      }
      brands: {
        Row: {
          created_at: string
          id: string
          image_path: string | null
          is_active: boolean
          name_ar: string
          name_en: string
        }
        Insert: {
          created_at?: string
          id?: string
          image_path?: string | null
          is_active?: boolean
          name_ar: string
          name_en: string
        }
        Update: {
          created_at?: string
          id?: string
          image_path?: string | null
          is_active?: boolean
          name_ar?: string
          name_en?: string
        }
        Relationships: []
      }
      delivery_areas: {
        Row: {
          governorate_id: string
          id: string
          is_active: boolean
          name_ar: string
          name_en: string
        }
        Insert: {
          governorate_id: string
          id?: string
          is_active?: boolean
          name_ar: string
          name_en: string
        }
        Update: {
          governorate_id?: string
          id?: string
          is_active?: boolean
          name_ar?: string
          name_en?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_areas_governorate_id_fkey"
            columns: ["governorate_id"]
            isOneToOne: false
            referencedRelation: "governorates"
            referencedColumns: ["id"]
          },
        ]
      }
      discounts: {
        Row: {
          brand_id: string | null
          ends_at: string
          id: string
          is_active: boolean
          name: string | null
          percent: number
          product_id: string | null
          product_type_id: string | null
          starts_at: string
        }
        Insert: {
          brand_id?: string | null
          ends_at: string
          id?: string
          is_active?: boolean
          name?: string | null
          percent: number
          product_id?: string | null
          product_type_id?: string | null
          starts_at: string
        }
        Update: {
          brand_id?: string | null
          ends_at?: string
          id?: string
          is_active?: boolean
          name?: string | null
          percent?: number
          product_id?: string | null
          product_type_id?: string | null
          starts_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "discounts_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discounts_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discounts_product_type_id_fkey"
            columns: ["product_type_id"]
            isOneToOne: false
            referencedRelation: "product_types"
            referencedColumns: ["id"]
          },
        ]
      }
      governorates: {
        Row: {
          delivery_fee: number
          id: string
          is_active: boolean
          name_ar: string
          name_en: string
        }
        Insert: {
          delivery_fee: number
          id?: string
          is_active?: boolean
          name_ar: string
          name_en: string
        }
        Update: {
          delivery_fee?: number
          id?: string
          is_active?: boolean
          name_ar?: string
          name_en?: string
        }
        Relationships: []
      }
      hair_types: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name_ar: string
          name_en: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name_ar: string
          name_en: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name_ar?: string
          name_en?: string
        }
        Relationships: []
      }
      homepage_content: {
        Row: {
          created_at: string
          cta_ar: string
          cta_en: string
          description_ar: string
          description_en: string
          id: string
          image_path: string | null
          is_active: boolean
          kind: string
          name_ar: string
          name_en: string
          product_type_ids: string[]
          revision: number
          sort_order: number
        }
        Insert: {
          created_at?: string
          cta_ar?: string
          cta_en?: string
          description_ar?: string
          description_en?: string
          id?: string
          image_path?: string | null
          is_active?: boolean
          kind: string
          name_ar: string
          name_en: string
          product_type_ids?: string[]
          revision?: number
          sort_order?: number
        }
        Update: {
          created_at?: string
          cta_ar?: string
          cta_en?: string
          description_ar?: string
          description_en?: string
          id?: string
          image_path?: string | null
          is_active?: boolean
          kind?: string
          name_ar?: string
          name_en?: string
          product_type_ids?: string[]
          revision?: number
          sort_order?: number
        }
        Relationships: []
      }
      homepage_product_sections: {
        Row: {
          id: string
          is_active: boolean
          item_limit: number
          name_ar: string
          name_en: string
          product_ids: string[]
          revision: number
          sort_order: number
          source: string
        }
        Insert: {
          id?: string
          is_active?: boolean
          item_limit?: number
          name_ar: string
          name_en: string
          product_ids?: string[]
          revision?: number
          sort_order?: number
          source: string
        }
        Update: {
          id?: string
          is_active?: boolean
          item_limit?: number
          name_ar?: string
          name_en?: string
          product_ids?: string[]
          revision?: number
          sort_order?: number
          source?: string
        }
        Relationships: []
      }
      inventory_balances: {
        Row: {
          average_cost: number
          on_hand: number
          reserved: number
          variant_id: string
        }
        Insert: {
          average_cost?: number
          on_hand?: number
          reserved?: number
          variant_id: string
        }
        Update: {
          average_cost?: number
          on_hand?: number
          reserved?: number
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_balances_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: true
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_name: string
          quantity: number
          size_name: string
          sku: string
          unit_price: number
          variant_id: string
        }
        Insert: {
          id?: string
          order_id: string
          product_name: string
          quantity: number
          size_name: string
          sku: string
          unit_price: number
          variant_id: string
        }
        Update: {
          id?: string
          order_id?: string
          product_name?: string
          quantity?: number
          size_name?: string
          sku?: string
          unit_price?: number
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address_snapshot: string
          area_id: string
          created_at: string
          customer_email: string | null
          customer_name: string
          customer_phone: string
          discount_total: number
          governorate_id: string
          id: string
          order_number: number
          payment_method: string
          payment_status: string
          shipping_fee: number
          status: string
          subtotal: number
          total: number | null
        }
        Insert: {
          address_snapshot: string
          area_id: string
          created_at?: string
          customer_email?: string | null
          customer_name: string
          customer_phone: string
          discount_total?: number
          governorate_id: string
          id?: string
          order_number?: never
          payment_method: string
          payment_status?: string
          shipping_fee: number
          status?: string
          subtotal: number
          total?: number | null
        }
        Update: {
          address_snapshot?: string
          area_id?: string
          created_at?: string
          customer_email?: string | null
          customer_name?: string
          customer_phone?: string
          discount_total?: number
          governorate_id?: string
          id?: string
          order_number?: never
          payment_method?: string
          payment_status?: string
          shipping_fee?: number
          status?: string
          subtotal?: number
          total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_area_id_governorate_id_fkey"
            columns: ["area_id", "governorate_id"]
            isOneToOne: false
            referencedRelation: "delivery_areas"
            referencedColumns: ["id", "governorate_id"]
          },
          {
            foreignKeyName: "orders_governorate_id_fkey"
            columns: ["governorate_id"]
            isOneToOne: false
            referencedRelation: "governorates"
            referencedColumns: ["id"]
          },
        ]
      }
      permissions: {
        Row: {
          code: string
        }
        Insert: {
          code: string
        }
        Update: {
          code?: string
        }
        Relationships: []
      }
      point_options: {
        Row: {
          conversion_value: number
          expiration_days: number
          id: string
          is_active: boolean
          max_deductible_value: number
          points_per_egp: number
          profile_points: number
          singleton: boolean
        }
        Insert: {
          conversion_value: number
          expiration_days: number
          id?: string
          is_active?: boolean
          max_deductible_value: number
          points_per_egp: number
          profile_points: number
          singleton?: boolean
        }
        Update: {
          conversion_value?: number
          expiration_days?: number
          id?: string
          is_active?: boolean
          max_deductible_value?: number
          points_per_egp?: number
          profile_points?: number
          singleton?: boolean
        }
        Relationships: []
      }
      product_type_details: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name_ar: string
          name_en: string
          product_type_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name_ar: string
          name_en: string
          product_type_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name_ar?: string
          name_en?: string
          product_type_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_type_details_product_type_id_fkey"
            columns: ["product_type_id"]
            isOneToOne: false
            referencedRelation: "product_types"
            referencedColumns: ["id"]
          },
        ]
      }
      product_types: {
        Row: {
          created_at: string
          id: string
          image_path: string | null
          is_active: boolean
          name_ar: string
          name_en: string
        }
        Insert: {
          created_at?: string
          id?: string
          image_path?: string | null
          is_active?: boolean
          name_ar: string
          name_en: string
        }
        Update: {
          created_at?: string
          id?: string
          image_path?: string | null
          is_active?: boolean
          name_ar?: string
          name_en?: string
        }
        Relationships: []
      }
      product_variants: {
        Row: {
          compare_at: number | null
          id: string
          is_active: boolean
          price: number
          product_id: string
          size_id: string
          sku: string
        }
        Insert: {
          compare_at?: number | null
          id: string
          is_active?: boolean
          price: number
          product_id: string
          size_id: string
          sku: string
        }
        Update: {
          compare_at?: number | null
          id?: string
          is_active?: boolean
          price?: number
          product_id?: string
          size_id?: string
          sku?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_variants_size_id_fkey"
            columns: ["size_id"]
            isOneToOne: false
            referencedRelation: "sizes"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand_id: string
          created_at: string
          data: Json
          id: string
          last_edit_id: string | null
          product_type_detail_id: string
          product_type_id: string
          revision: number
          status: string
        }
        Insert: {
          brand_id: string
          created_at?: string
          data: Json
          id: string
          last_edit_id?: string | null
          product_type_detail_id: string
          product_type_id: string
          revision?: number
          status?: string
        }
        Update: {
          brand_id?: string
          created_at?: string
          data?: Json
          id?: string
          last_edit_id?: string | null
          product_type_detail_id?: string
          product_type_id?: string
          revision?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_product_type_detail_id_fkey"
            columns: ["product_type_detail_id"]
            isOneToOne: false
            referencedRelation: "product_type_details"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_product_type_id_fkey"
            columns: ["product_type_id"]
            isOneToOne: false
            referencedRelation: "product_types"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_lines: {
        Row: {
          id: string
          purchase_id: string
          quantity: number
          unit_cost: number
          variant_id: string
        }
        Insert: {
          id?: string
          purchase_id: string
          quantity: number
          unit_cost: number
          variant_id: string
        }
        Update: {
          id?: string
          purchase_id?: string
          quantity?: number
          unit_cost?: number
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_lines_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_lines_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      purchases: {
        Row: {
          created_at: string
          id: string
          invoice_date: string
          invoice_number: string
          notes: string
          received_at: string | null
          received_by: string | null
          revision: number
          status: string
          vendor_id: string
        }
        Insert: {
          created_at?: string
          id: string
          invoice_date: string
          invoice_number: string
          notes?: string
          received_at?: string | null
          received_by?: string | null
          revision?: number
          status?: string
          vendor_id: string
        }
        Update: {
          created_at?: string
          id?: string
          invoice_date?: string
          invoice_number?: string
          notes?: string
          received_at?: string | null
          received_by?: string | null
          revision?: number
          status?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchases_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          permission_code: string
          role_id: string
        }
        Insert: {
          permission_code: string
          role_id: string
        }
        Update: {
          permission_code?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_code_fkey"
            columns: ["permission_code"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          id: string
          name: string
        }
        Insert: {
          id?: string
          name: string
        }
        Update: {
          id?: string
          name?: string
        }
        Relationships: []
      }
      shipping_offers: {
        Row: {
          discount_amount: number
          ends_at: string
          free_shipping: boolean
          id: string
          is_active: boolean
          minimum_subtotal: number
          name: string
          starts_at: string
        }
        Insert: {
          discount_amount: number
          ends_at: string
          free_shipping?: boolean
          id?: string
          is_active?: boolean
          minimum_subtotal: number
          name: string
          starts_at: string
        }
        Update: {
          discount_amount?: number
          ends_at?: string
          free_shipping?: boolean
          id?: string
          is_active?: boolean
          minimum_subtotal?: number
          name?: string
          starts_at?: string
        }
        Relationships: []
      }
      sizes: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name_ar: string
          name_en: string
          unit: string | null
          value: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name_ar: string
          name_en: string
          unit?: string | null
          value?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name_ar?: string
          name_en?: string
          unit?: string | null
          value?: number | null
        }
        Relationships: []
      }
      skin_types: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name_ar: string
          name_en: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name_ar: string
          name_en: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name_ar?: string
          name_en?: string
        }
        Relationships: []
      }
      staff_accounts: {
        Row: {
          display_name: string
          is_active: boolean
          user_code: string
          user_id: string
        }
        Insert: {
          display_name: string
          is_active?: boolean
          user_code: string
          user_id: string
        }
        Update: {
          display_name?: string
          is_active?: boolean
          user_code?: string
          user_id?: string
        }
        Relationships: []
      }
      stock_movements: {
        Row: {
          actor_id: string
          created_at: string
          id: string
          purchase_id: string
          quantity: number
          unit_cost: number
          variant_id: string
        }
        Insert: {
          actor_id: string
          created_at?: string
          id?: string
          purchase_id: string
          quantity: number
          unit_cost: number
          variant_id: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          id?: string
          purchase_id?: string
          quantity?: number
          unit_cost?: number
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      storefront_products: {
        Row: {
          brand_id: string
          id: string
          image_path: string | null
          is_published: boolean
          name_ar: string
          name_en: string
          price: number
          product_type_id: string
          published_at: string
        }
        Insert: {
          brand_id: string
          id: string
          image_path?: string | null
          is_published?: boolean
          name_ar: string
          name_en: string
          price: number
          product_type_id: string
          published_at?: string
        }
        Update: {
          brand_id?: string
          id?: string
          image_path?: string | null
          is_published?: boolean
          name_ar?: string
          name_en?: string
          price?: number
          product_type_id?: string
          published_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "storefront_products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "storefront_products_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "storefront_products_product_type_id_fkey"
            columns: ["product_type_id"]
            isOneToOne: false
            referencedRelation: "product_types"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          role_id: string
          user_id: string
        }
        Insert: {
          role_id: string
          user_id: string
        }
        Update: {
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      vendors: {
        Row: {
          address: string
          created_at: string
          email: string
          id: string
          is_active: boolean
          name: string
          phone: string
        }
        Insert: {
          address?: string
          created_at?: string
          email?: string
          id?: string
          is_active?: boolean
          name: string
          phone?: string
        }
        Update: {
          address?: string
          created_at?: string
          email?: string
          id?: string
          is_active?: boolean
          name?: string
          phone?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_product_draft: { Args: { payload: Json }; Returns: string }
      get_delivery_fee: {
        Args: { area: string; governorate: string }
        Returns: number
      }
      get_product_detail: { Args: { target: string }; Returns: Json }
      get_shopping_products: { Args: { product_ids: string[] }; Returns: Json }
      get_section_products: { Args: { section_id: string }; Returns: string[] }
      get_stock_quantities: {
        Args: never
        Returns: {
          on_hand: number
          reserved: number
          variant_id: string
        }[]
      }
      get_storefront_prices: {
        Args: { product_ids: string[] }
        Returns: {
          discount_percent: number
          original_price: number
          product_id: string
          sale_price: number
        }[]
      }
      has_permission: {
        Args: { required_permission: string }
        Returns: boolean
      }
      receive_purchase: {
        Args: { expected_revision: number; purchase: string }
        Returns: string
      }
      save_purchase: { Args: { payload: Json }; Returns: string }
      set_product_publication: {
        Args: { target: string; visible: boolean }
        Returns: undefined
      }
      update_product: {
        Args: { expected_revision: number; mutation_id: string; payload: Json }
        Returns: number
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
