import { 
  type Product, type InsertProduct, 
  type Consultation, type InsertConsultation, 
  type CartItem, type InsertCartItem,
  type Category, type InsertCategory,
  type FabricType, type InsertFabricType,
  type FabricColor, type InsertFabricColor,
  products, consultations, cartItems, categories, fabricTypes, fabricColors
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

// Storage interface for Gallery Asia furniture store
export interface IStorage {
  // Product methods
  getProduct(id: string): Promise<Product | undefined>;
  getProductsByCategory(category: string): Promise<Product[]>;
  getAllProducts(): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  
  // Category methods
  getAllCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;
  deleteCategory(id: string): Promise<void>;
  
  // Fabric type methods
  getAllFabricTypes(): Promise<FabricType[]>;
  createFabricType(fabricType: InsertFabricType): Promise<FabricType>;
  updateFabricType(id: string, fabricType: Partial<InsertFabricType>): Promise<FabricType | undefined>;
  deleteFabricType(id: string): Promise<void>;
  
  // Fabric color methods
  getAllFabricColors(): Promise<FabricColor[]>;
  createFabricColor(fabricColor: InsertFabricColor): Promise<FabricColor>;
  updateFabricColor(id: string, fabricColor: Partial<InsertFabricColor>): Promise<FabricColor | undefined>;
  deleteFabricColor(id: string): Promise<void>;
  
  // Consultation methods
  getConsultation(id: string): Promise<Consultation | undefined>;
  createConsultation(consultation: InsertConsultation): Promise<Consultation>;
  
  // Cart methods
  getCartItems(sessionId: string): Promise<CartItem[]>;
  addCartItem(cartItem: InsertCartItem): Promise<CartItem>;
  removeCartItem(id: string): Promise<void>;
  clearCart(sessionId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private products: Map<string, Product>;
  private consultations: Map<string, Consultation>;
  private cartItems: Map<string, CartItem>;
  private categories: Map<string, Category>;
  private fabricTypes: Map<string, FabricType>;
  private fabricColors: Map<string, FabricColor>;

  constructor() {
    this.products = new Map();
    this.consultations = new Map();
    this.cartItems = new Map();
    this.categories = new Map();
    this.fabricTypes = new Map();
    this.fabricColors = new Map();
    
    // Initialize with default data
    this.initializeDefaultData();
  }

  private initializeDefaultData() {
    // Initialize default categories
    const defaultCategories = [
      { name: "bedroom", displayName: "Bedroom" },
      { name: "hallway", displayName: "Hallway" },
      { name: "living-room", displayName: "Living Room" },
      { name: "bathroom", displayName: "Bathroom" }
    ];
    
    defaultCategories.forEach(cat => {
      const id = randomUUID();
      this.categories.set(id, { id, ...cat });
    });

    // Initialize default fabric types
    const defaultFabricTypes = [
      { value: "cotton", label: "القطن" },
      { value: "linen", label: "الكتان" },
      { value: "silk", label: "الحرير" },
      { value: "wool", label: "الصوف" },
      { value: "polyester", label: "البوليستر" },
      { value: "velvet", label: "المخمل" },
      { value: "chiffon", label: "الشيفون" },
      { value: "lace", label: "الدانتيل" },
      { value: "crepe", label: "الكريب" },
      { value: "satin", label: "الساتان" },
      { value: "bamboo", label: "بامبو" },
      { value: "hemp", label: "القنب" },
      { value: "jute", label: "الجوت" },
      { value: "rayon", label: "الرايون" },
      { value: "jacquard", label: "الجاكار" },
      { value: "organza", label: "الاورجانزا" },
      { value: "jersey", label: "الجيرسي" },
      { value: "felt", label: "الجوخ" },
      { value: "fiber", label: "الفيبر" },
      { value: "spandex", label: "السِبانداكس (ليكرا)" }
    ];
    
    defaultFabricTypes.forEach(fabric => {
      const id = randomUUID();
      this.fabricTypes.set(id, { id, ...fabric });
    });

    // Initialize default fabric colors
    const defaultFabricColors = [
      { value: "white", label: "أبيض" },
      { value: "black", label: "أسود" },
      { value: "red", label: "أحمر" },
      { value: "blue", label: "أزرق" },
      { value: "green", label: "أخضر" },
      { value: "yellow", label: "أصفر" },
      { value: "brown", label: "بني" },
      { value: "gray", label: "رمادي" },
      { value: "pink", label: "وردي" },
      { value: "purple", label: "بنفسجي" },
      { value: "orange", label: "برتقالي" },
      { value: "navy", label: "كحلي" },
      { value: "beige", label: "بيج" },
      { value: "cream", label: "كريمي" },
      { value: "gold", label: "ذهبي" },
      { value: "silver", label: "فضي" },
      { value: "burgundy", label: "خمري" },
      { value: "teal", label: "أزرق مخضر" },
      { value: "ivory", label: "عاجي" },
      { value: "charcoal", label: "فحمي" }
    ];
    
    defaultFabricColors.forEach(color => {
      const id = randomUUID();
      this.fabricColors.set(id, { id, ...color });
    });
  }

  // Product methods
  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    return Array.from(this.products.values()).filter(
      (product) => product.category === category,
    );
  }

  async getAllProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { ...insertProduct, id };
    this.products.set(id, product);
    return product;
  }

  async deleteProduct(id: string): Promise<void> {
    this.products.delete(id);
  }

  // Category methods
  async getAllCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = randomUUID();
    const category: Category = { ...insertCategory, id };
    this.categories.set(id, category);
    return category;
  }

  async deleteCategory(id: string): Promise<void> {
    this.categories.delete(id);
  }

  // Fabric type methods
  async getAllFabricTypes(): Promise<FabricType[]> {
    return Array.from(this.fabricTypes.values());
  }

  async createFabricType(insertFabricType: InsertFabricType): Promise<FabricType> {
    const id = randomUUID();
    const fabricType: FabricType = { ...insertFabricType, id };
    this.fabricTypes.set(id, fabricType);
    return fabricType;
  }

  async updateFabricType(id: string, updates: Partial<InsertFabricType>): Promise<FabricType | undefined> {
    const existing = this.fabricTypes.get(id);
    if (!existing) return undefined;
    
    const updated: FabricType = { ...existing, ...updates };
    this.fabricTypes.set(id, updated);
    return updated;
  }

  async deleteFabricType(id: string): Promise<void> {
    this.fabricTypes.delete(id);
  }

  // Fabric color methods
  async getAllFabricColors(): Promise<FabricColor[]> {
    return Array.from(this.fabricColors.values());
  }

  async createFabricColor(insertFabricColor: InsertFabricColor): Promise<FabricColor> {
    const id = randomUUID();
    const fabricColor: FabricColor = { ...insertFabricColor, id };
    this.fabricColors.set(id, fabricColor);
    return fabricColor;
  }

  async updateFabricColor(id: string, updates: Partial<InsertFabricColor>): Promise<FabricColor | undefined> {
    const existing = this.fabricColors.get(id);
    if (!existing) return undefined;
    
    const updated: FabricColor = { ...existing, ...updates };
    this.fabricColors.set(id, updated);
    return updated;
  }

  async deleteFabricColor(id: string): Promise<void> {
    this.fabricColors.delete(id);
  }

  // Consultation methods
  async getConsultation(id: string): Promise<Consultation | undefined> {
    return this.consultations.get(id);
  }

  async createConsultation(insertConsultation: InsertConsultation): Promise<Consultation> {
    const id = randomUUID();
    const consultation: Consultation = { 
      ...insertConsultation, 
      id,
      fabricType: insertConsultation.fabricType || null,
      fabricColor: insertConsultation.fabricColor || null
    };
    this.consultations.set(id, consultation);
    return consultation;
  }

  // Cart methods
  async getCartItems(sessionId: string): Promise<CartItem[]> {
    return Array.from(this.cartItems.values()).filter(
      (item) => item.sessionId === sessionId,
    );
  }

  async addCartItem(insertCartItem: InsertCartItem): Promise<CartItem> {
    const id = randomUUID();
    const cartItem: CartItem = { 
      ...insertCartItem, 
      id,
      quantity: insertCartItem.quantity || 1
    };
    this.cartItems.set(id, cartItem);
    return cartItem;
  }

  async removeCartItem(id: string): Promise<void> {
    this.cartItems.delete(id);
  }

  async clearCart(sessionId: string): Promise<void> {
    const itemsToRemove = Array.from(this.cartItems.entries())
      .filter(([, item]) => item.sessionId === sessionId)
      .map(([id]) => id);
    
    itemsToRemove.forEach(id => this.cartItems.delete(id));
  }
}

// Database storage implementation
export class DatabaseStorage implements IStorage {
  constructor() {
    // Initialize database with default data if empty
    this.initializeDefaultData();
  }

  private async initializeDefaultData() {
    try {
      // Check if categories already exist
      const existingCategories = await db.select().from(categories);
      if (existingCategories.length === 0) {
        const defaultCategories = [
          { name: "bedroom", displayName: "Bedroom" },
          { name: "hallway", displayName: "Hallway" },
          { name: "living-room", displayName: "Living Room" },
          { name: "bathroom", displayName: "Bathroom" }
        ];
        
        await db.insert(categories).values(defaultCategories);
        console.log("Initialized default categories");
      }

      // Check if fabric types already exist
      const existingFabricTypes = await db.select().from(fabricTypes);
      if (existingFabricTypes.length === 0) {
        const defaultFabricTypes = [
          { value: "cotton", label: "القطن" },
          { value: "linen", label: "الكتان" },
          { value: "silk", label: "الحرير" },
          { value: "wool", label: "الصوف" },
          { value: "polyester", label: "البوليستر" },
          { value: "velvet", label: "المخمل" },
          { value: "chiffon", label: "الشيفون" },
          { value: "lace", label: "الدانتيل" },
          { value: "crepe", label: "الكريب" },
          { value: "satin", label: "الساتان" },
          { value: "bamboo", label: "بامبو" },
          { value: "hemp", label: "القنب" },
          { value: "jute", label: "الجوت" },
          { value: "rayon", label: "الرايون" },
          { value: "jacquard", label: "الجاكار" },
          { value: "organza", label: "الاورجانزا" },
          { value: "jersey", label: "الجيرسي" },
          { value: "felt", label: "الجوخ" },
          { value: "fiber", label: "الفيبر" },
          { value: "spandex", label: "السِبانداكس (ليكرا)" }
        ];
        
        await db.insert(fabricTypes).values(defaultFabricTypes);
        console.log("Initialized default fabric types");
      }

      // Check if fabric colors already exist
      const existingFabricColors = await db.select().from(fabricColors);
      if (existingFabricColors.length === 0) {
        const defaultFabricColors = [
          { value: "white", label: "أبيض" },
          { value: "black", label: "أسود" },
          { value: "red", label: "أحمر" },
          { value: "blue", label: "أزرق" },
          { value: "green", label: "أخضر" },
          { value: "yellow", label: "أصفر" },
          { value: "brown", label: "بني" },
          { value: "gray", label: "رمادي" },
          { value: "pink", label: "وردي" },
          { value: "purple", label: "بنفسجي" },
          { value: "orange", label: "برتقالي" },
          { value: "navy", label: "كحلي" },
          { value: "beige", label: "بيج" },
          { value: "cream", label: "كريمي" },
          { value: "gold", label: "ذهبي" },
          { value: "silver", label: "فضي" },
          { value: "burgundy", label: "خمري" },
          { value: "teal", label: "أزرق مخضر" },
          { value: "ivory", label: "عاجي" },
          { value: "charcoal", label: "فحمي" }
        ];
        
        await db.insert(fabricColors).values(defaultFabricColors);
        console.log("Initialized default fabric colors");
      }
    } catch (error) {
      console.error("Error initializing default data:", error);
    }
  }

  // Product methods
  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.category, category));
  }

  async getAllProducts(): Promise<Product[]> {
    return await db.select().from(products);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const [product] = await db.insert(products).values(insertProduct).returning();
    return product;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  // Category methods
  async getAllCategories(): Promise<Category[]> {
    return await db.select().from(categories);
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db.insert(categories).values(insertCategory).returning();
    return category;
  }

  async deleteCategory(id: string): Promise<void> {
    await db.delete(categories).where(eq(categories.id, id));
  }

  // Fabric type methods
  async getAllFabricTypes(): Promise<FabricType[]> {
    return await db.select().from(fabricTypes);
  }

  async createFabricType(insertFabricType: InsertFabricType): Promise<FabricType> {
    const [fabricType] = await db.insert(fabricTypes).values(insertFabricType).returning();
    return fabricType;
  }

  async updateFabricType(id: string, updates: Partial<InsertFabricType>): Promise<FabricType | undefined> {
    const [fabricType] = await db.update(fabricTypes)
      .set(updates)
      .where(eq(fabricTypes.id, id))
      .returning();
    return fabricType || undefined;
  }

  async deleteFabricType(id: string): Promise<void> {
    await db.delete(fabricTypes).where(eq(fabricTypes.id, id));
  }

  // Fabric color methods
  async getAllFabricColors(): Promise<FabricColor[]> {
    return await db.select().from(fabricColors);
  }

  async createFabricColor(insertFabricColor: InsertFabricColor): Promise<FabricColor> {
    const [fabricColor] = await db.insert(fabricColors).values(insertFabricColor).returning();
    return fabricColor;
  }

  async updateFabricColor(id: string, updates: Partial<InsertFabricColor>): Promise<FabricColor | undefined> {
    const [fabricColor] = await db.update(fabricColors)
      .set(updates)
      .where(eq(fabricColors.id, id))
      .returning();
    return fabricColor || undefined;
  }

  async deleteFabricColor(id: string): Promise<void> {
    await db.delete(fabricColors).where(eq(fabricColors.id, id));
  }

  // Consultation methods
  async getConsultation(id: string): Promise<Consultation | undefined> {
    const [consultation] = await db.select().from(consultations).where(eq(consultations.id, id));
    return consultation || undefined;
  }

  async createConsultation(insertConsultation: InsertConsultation): Promise<Consultation> {
    const [consultation] = await db.insert(consultations).values(insertConsultation).returning();
    return consultation;
  }

  // Cart methods
  async getCartItems(sessionId: string): Promise<CartItem[]> {
    return await db.select().from(cartItems).where(eq(cartItems.sessionId, sessionId));
  }

  async addCartItem(insertCartItem: InsertCartItem): Promise<CartItem> {
    const [cartItem] = await db.insert(cartItems).values(insertCartItem).returning();
    return cartItem;
  }

  async removeCartItem(id: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.id, id));
  }

  async clearCart(sessionId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.sessionId, sessionId));
  }
}

export const storage = new DatabaseStorage();
