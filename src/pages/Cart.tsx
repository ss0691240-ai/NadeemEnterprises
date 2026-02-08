import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ArrowLeft, ShoppingBag, Tag } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { validateCoupon, Coupon } from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";

const Cart = () => {
  const { items, updateQuantity, removeFromCart, totalPrice } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    
    setCouponLoading(true);
    try {
      const coupon = await validateCoupon(couponCode.toUpperCase());
      if (coupon) {
        if (coupon.minPurchase > totalPrice) {
          toast({
            title: "Minimum purchase not met",
            description: `This coupon requires a minimum purchase of $${coupon.minPurchase}`,
            variant: "destructive",
          });
        } else {
          setAppliedCoupon(coupon);
          toast({ title: "Coupon applied!", description: `You saved ${coupon.discountType === "percentage" ? coupon.discountValue + "%" : "$" + coupon.discountValue}` });
        }
      } else {
        toast({ title: "Invalid coupon", description: "This coupon is invalid or expired", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error applying coupon", variant: "destructive" });
    } finally {
      setCouponLoading(false);
    }
  };

  const calculateDiscount = () => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.discountType === "percentage") {
      return totalPrice * (appliedCoupon.discountValue / 100);
    }
    return appliedCoupon.discountValue;
  };

  const discount = calculateDiscount();
  const shipping = totalPrice >= 500 ? 0 : 25;
  const tax = (totalPrice - discount) * 0.1;
  const finalTotal = totalPrice - discount + shipping + tax;

  const handleCheckout = () => {
    if (!user) {
      toast({ title: "Please login to checkout", description: "You need to be logged in to place an order" });
      navigate("/auth");
      return;
    }
    navigate("/checkout", { state: { appliedCoupon } });
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-20 min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h1 className="text-3xl font-display font-bold mb-4">Your Cart is Empty</h1>
            <p className="text-muted-foreground mb-8">Looks like you haven't added anything to your cart yet.</p>
            <Link to="/shop">
              <Button variant="hero">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Continue Shopping
              </Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-20">
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-4xl font-display font-bold mb-8">Shopping Cart</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-6">
              {items.map((item) => (
                <div key={item.product.id} className="flex gap-6 p-6 bg-card rounded-lg border border-border">
                  <Link to={`/product/${item.product.id}`} className="w-24 h-24 md:w-32 md:h-32 rounded-md overflow-hidden bg-secondary flex-shrink-0">
                    <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                  </Link>
                  <div className="flex-1 flex flex-col">
                    <div className="flex justify-between">
                      <div>
                        <Link to={`/product/${item.product.id}`} className="font-display font-semibold text-lg hover:text-primary transition-colors">
                          {item.product.name}
                        </Link>
                        <p className="text-sm text-muted-foreground">{item.product.category}</p>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => removeFromCart(item.product.id)} className="text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center border border-border rounded-md">
                        <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="p-2 hover:bg-secondary transition-colors">
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-10 text-center text-sm font-medium">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} className="p-2 hover:bg-secondary transition-colors">
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">Rs{((item.product.salePrice || item.product.price) * item.quantity).toLocaleString()}</p>
                        {item.product.salePrice && (
                          <p className="text-sm text-muted-foreground line-through">${(item.product.price * item.quantity).toLocaleString()}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-card rounded-lg border border-border p-6 sticky top-24">
                <h2 className="text-xl font-display font-bold mb-6">Order Summary</h2>

                {/* Coupon Code */}
                <div className="mb-6">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Coupon code"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        className="pl-10 bg-secondary border-border uppercase"
                        disabled={!!appliedCoupon}
                      />
                    </div>
                    {appliedCoupon ? (
                      <Button variant="outline" onClick={() => { setAppliedCoupon(null); setCouponCode(""); }}>
                        Remove
                      </Button>
                    ) : (
                      <Button variant="outline" onClick={handleApplyCoupon} disabled={couponLoading}>
                        {couponLoading ? "..." : "Apply"}
                      </Button>
                    )}
                  </div>
                  {appliedCoupon && (
                    <p className="text-sm text-green-500 mt-2">
                      Coupon "{appliedCoupon.code}" applied!
                    </p>
                  )}
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>Rs{totalPrice.toLocaleString()}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-sm text-green-500">
                      <span>Discount</span>
                      <span>-${discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>{shipping === 0 ? "Free" : `$${shipping}`}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax (10%)</span>
                    <span>Rs{tax.toFixed(2)}</span>
                  </div>
                </div>

                <div className="border-t border-border pt-4 mb-6">
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span className="text-primary">RS{finalTotal.toFixed(2)}</span>
                  </div>
                </div>

                <Button variant="hero" className="w-full mb-4" onClick={handleCheckout}>
                  Proceed to Checkout
                </Button>

                <Link to="/shop" className="block">
                  <Button variant="outline" className="w-full">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Continue Shopping
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Cart;
