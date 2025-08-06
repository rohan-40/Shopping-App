import React, { createContext, useEffect, useState } from "react";
import { backend_url } from "../App";

export const ShopContext = createContext(null);

const ShopContextProvider = (props) => {
  const [products, setProducts] = useState([]);

  const getDefaultCart = () => {
    return {}; // Cart keys: "productId_size", e.g. "101_M"
  };

  const [cartItems, setCartItems] = useState(getDefaultCart());

  const fetchCart = () => {
    const authToken = localStorage.getItem("auth-token");
    if (authToken) {
      fetch(`${backend_url}/getcart`, {
        method: "POST",
        headers: {
          Accept: "application/form-data",
          "auth-token": authToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      })
        .then((resp) => resp.json())
        .then((data) => setCartItems(data))
        .catch((err) => console.error("Failed to fetch cart:", err));
    }
  };

  useEffect(() => {
    fetch(`${backend_url}/allproducts`)
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.error("Failed to fetch products:", err));

    fetchCart();
  }, []);

  const getTotalCartAmount = () => {
    let totalAmount = 0;
    for (const key in cartItems) {
      if (cartItems[key] > 0) {
        try {
          const [id] = key.split("_");
          const itemInfo = products.find(
            (product) => product.id === Number(id)
          );
          if (itemInfo) {
            totalAmount += cartItems[key] * itemInfo.new_price;
          }
        } catch (error) {
          console.error("Error calculating total amount:", error);
        }
      }
    }
    return totalAmount;
  };

  const getTotalCartItems = () => {
    let totalItem = 0;
    for (const key in cartItems) {
      if (cartItems[key] > 0) {
        totalItem += cartItems[key];
      }
    }
    return totalItem;
  };

  const addToCart = (itemId, size) => {
    if (!localStorage.getItem("auth-token")) {
      alert("Please Login");
      return;
    }
    const key = `${itemId}_${size}`;
    setCartItems((prev) => ({
      ...prev,
      [key]: (prev[key] || 0) + 1,
    }));

    fetch(`${backend_url}/addtocart`, {
      method: "POST",
      headers: {
        Accept: "application/form-data",
        "auth-token": localStorage.getItem("auth-token"),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ itemId, size }),
    }).catch((err) => console.error("Failed to add to cart:", err));
  };

  const removeFromCart = (itemId, size) => {
    const key = `${itemId}_${size}`;
    setCartItems((prev) => {
      const updated = { ...prev };
      if (!updated[key]) return { ...updated }; // ensure new object
      if (updated[key] <= 1) {
        delete updated[key];
      } else {
        updated[key] -= 1;
      }
      return { ...updated }; // ensure re-render
    });

    fetch(`${backend_url}/removefromcart`, {
      method: "POST",
      headers: {
        Accept: "application/form-data",
        "auth-token": localStorage.getItem("auth-token"),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ itemId, size }),
    }).catch((err) => console.error("Failed to remove from cart:", err));
  };

  // Optional utility to manually reload cart if needed
  const reloadCart = () => {
    fetchCart();
  };

  const contextValue = {
    products,
    cartItems,
    getTotalCartItems,
    getTotalCartAmount,
    addToCart,
    removeFromCart,
    reloadCart,
  };

  return (
    <ShopContext.Provider value={contextValue}>
      {props.children}
    </ShopContext.Provider>
  );
};

export default ShopContextProvider;
