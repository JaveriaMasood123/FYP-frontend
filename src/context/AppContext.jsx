// // src/context/AppContext.jsx

// import React, { createContext, useContext, useState, useEffect } from 'react';
// // import { geminiService } from '../services/geminiService';
// import { MOCK_USERS, MOCK_CATEGORIES, MOCK_MENU_ITEMS, MOCK_ORDERS } from '../constants';

// const AppContext = createContext();

// export const AppProvider = ({ children }) => {
//     const [isLoading, setIsLoading] = useState(true);
//     const [isFetchingRecs, setIsFetchingRecs] = useState(false);
//     const [currentUser, setCurrentUser] = useState(null);
//     const [users, setUsers] = useState([]);
//     const [menuItems, setMenuItems] = useState([]);
//     const [categories, setCategories] = useState([]);
//     const [orders, setOrders] = useState([]);
//     const [cart, setCart] = useState([]);
//     const [favorites, setFavorites] = useState([]);
//     const [mealPlan, setMealPlan] = useState([]);

//     // Load data from localStorage
//     useEffect(() => {
//         setIsLoading(true);
//         try {
//             const db = localStorage.getItem('gourmetgo_db');
//             let data;
//             if (db) {
//                 data = JSON.parse(db);
//             } else {
//                 data = {
//                     users: MOCK_USERS,
//                     menuItems: MOCK_MENU_ITEMS,
//                     categories: MOCK_CATEGORIES,
//                     orders: MOCK_ORDERS,
//                 };
//             }
//             setUsers(data.users || []);
//             setMenuItems(data.menuItems || []);
//             setCategories(data.categories || []);
//             setOrders(data.orders || []);

//             const userId = sessionStorage.getItem('userId');
//             if (userId) {
//                 const user = data.users.find(u => u.id === userId);
//                 if (user) {
//                     setCurrentUser(user);
//                     setCart(user.cart || []);
//                     setFavorites(user.favorites || []);
//                 } else {
//                     sessionStorage.removeItem('userId');
//                 }
//             }
//         } catch (err) {
//             console.error('Failed to load data from localStorage', err);
//         } finally {
//             setIsLoading(false);
//         }
//     }, []);

//     // Save data to localStorage
//     useEffect(() => {
//         if (!isLoading) {
//             const updatedUsers = currentUser
//                 ? users.map(u => u.id === currentUser.id ? { ...u, cart, favorites } : u)
//                 : users;
//             localStorage.setItem('gourmetgo_db', JSON.stringify({
//                 users: updatedUsers,
//                 menuItems,
//                 categories,
//                 orders,
//             }));
//         }
//     }, [users, menuItems, categories, orders, cart, favorites, currentUser, isLoading]);

//     // Meal Plan
//     const clearMealPlan = () => setMealPlan([]);

//     const generateMealPlan = async (budget) => {
//         if (!currentUser || currentUser.role !== 'CUSTOMER' || menuItems.length === 0) return;
//         setIsFetchingRecs(true);
//         try {
//             const userOrders = orders.filter(o => o.userId === currentUser.id);
//             const favoriteItems = menuItems.filter(item => favorites.includes(item.id));
//             const orderedItems = userOrders.flatMap(o => o.items.map(ci => ci.item));
//             const preferredItems = [...favoriteItems, ...orderedItems];
//             const uniqueNames = [...new Set(preferredItems.map(i => i.name))];
//             const potentialMenu = menuItems.filter(i => !uniqueNames.includes(i.name));
//             const menuToUse = potentialMenu.length > 0 ? potentialMenu : menuItems;

//             // Uncomment if geminiService is available
//             // const recommendedNames = await geminiService.getMealPlan(uniqueNames, menuToUse, budget);
//             // const recommendedItems = menuItems
//             //     .filter(i => recommendedNames.includes(i.name))
//             //     .sort((a, b) => recommendedNames.indexOf(a.name) - recommendedNames.indexOf(b.name));
//             // setMealPlan(recommendedItems);

//         } catch (err) {
//             console.error('Failed to generate meal plan', err);
//             setMealPlan([]);
//         } finally {
//             setIsFetchingRecs(false);
//         }
//     };

//     // Auth
//     const login = async (email, password) => {
//         const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
//         if (user) {
//             setCurrentUser(user);
//             setCart(user.cart || []);
//             setFavorites(user.favorites || []);
//             sessionStorage.setItem('userId', user.id);
//             return { success: true, user, message: 'Login successful.' };
//         }
//         return { success: false, user: null, message: 'Invalid email or password.' };
//     };

//     const logout = () => {
//         setCurrentUser(null);
//         setCart([]);
//         setFavorites([]);
//         setMealPlan([]);
//         sessionStorage.removeItem('userId');
//     };

//     const register = async (userData) => {
//         const exists = users.find(u => u.email.toLowerCase() === userData.email.toLowerCase());
//         if (exists) return { success: false, message: 'Email already exists.' };

//         const newUser = { ...userData, id: `user-${Date.now()}`, role: 'CUSTOMER' };
//         setUsers(prev => [...prev, newUser]);
//         await login(newUser.email, newUser.password);
//         return { success: true, message: 'Registration successful.' };
//     };

//     const registerCaterer = async (catererData) => {
//         const exists = users.find(u => u.email.toLowerCase() === catererData.email.toLowerCase());
//         if (exists) return { success: false, message: 'Email already exists.' };

//         const newCaterer = { ...catererData, id: `caterer-${Date.now()}`, role: 'CATERER' };
//         setUsers(prev => [...prev, newCaterer]);
//         await login(newCaterer.email, newCaterer.password); // auto-login after register
//         return { success: true, message: 'Caterer registration successful.' };
//     };

//     const resetPassword = async (email, newPassword) => {
//         let found = false;
//         setUsers(prev => prev.map(u => {
//             if (u.email.toLowerCase() === email.toLowerCase()) {
//                 found = true;
//                 return { ...u, password: newPassword };
//             }
//             return u;
//         }));
//         return found ? { success: true, message: 'Password reset successful.' } : { success: false, message: 'User not found.' };
//     };

//     // Users management
//     const addUser = async (userData) => {
//         const exists = users.find(u => u.email.toLowerCase() === userData.email.toLowerCase());
//         if (exists) return { success: false, message: 'Email already exists.' };
//         const newUser = { ...userData, id: `user-${Date.now()}` };
//         setUsers(prev => [...prev, newUser]);
//         return { success: true, message: 'User added successfully.' };
//     };

//     const updateUser = async (updatedUser) => {
//         setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
//         if (currentUser?.id === updatedUser.id) setCurrentUser(updatedUser);
//         return { success: true, message: 'User updated successfully.' };
//     };

//     const deleteUser = async (userId) => {
//         const u = users.find(u => u.id === userId);
//         if (!u) return { success: false, message: 'User not found.' };
//         if (u.role === 'CUSTOMER' && orders.some(o => o.userId === userId)) {
//             return { success: false, message: `Cannot delete customer "${u.name}" with orders.` };
//         }
//         setUsers(prev => prev.filter(u => u.id !== userId));
//         return { success: true, message: 'User deleted successfully.' };
//     };

//     // Menu management
//     const addMenuItem = async (itemData) => {
//         const newItem = { ...itemData, id: `item-${Date.now()}` };
//         setMenuItems(prev => [...prev, newItem]);
//         return { success: true, message: 'Item added successfully.' };
//     };
//     const updateMenuItem = async (updatedItem) => {
//         setMenuItems(prev => prev.map(i => i.id === updatedItem.id ? updatedItem : i));
//         setCart(prev => prev.map(ci => ci.item.id === updatedItem.id ? { ...ci, item: updatedItem } : ci));
//         return { success: true, message: 'Item updated successfully.' };
//     };
//     const deleteMenuItem = async (itemId) => {
//         setMenuItems(prev => prev.filter(i => i.id !== itemId));
//         setCart(prev => prev.filter(ci => ci.item.id !== itemId));
//         setFavorites(prev => prev.filter(id => id !== itemId));
//         return { success: true, message: 'Item deleted successfully.' };
//     };

//     // Category management
//     const addCategory = async (name) => {
//         if (categories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
//             return { success: false, message: 'Category exists.' };
//         }
//         const newCategory = { name, id: `cat-${Date.now()}` };
//         setCategories(prev => [...prev, newCategory]);
//         return { success: true, message: 'Category added.' };
//     };
//     const updateCategory = async (updatedCategory) => {
//         if (categories.some(c => c.name.toLowerCase() === updatedCategory.name.toLowerCase() && c.id !== updatedCategory.id)) {
//             return { success: false, message: 'Category name exists.' };
//         }
//         setCategories(prev => prev.map(c => c.id === updatedCategory.id ? updatedCategory : c));
//         return { success: true, message: 'Category updated.' };
//     };
//     const deleteCategory = async (categoryId) => {
//         if (categories.length <= 1) return { success: false, message: 'Cannot delete last category.' };
//         const defaultCat = categories.find(c => c.id !== categoryId);
//         setMenuItems(prev => prev.map(item => item.categoryId === categoryId ? { ...item, categoryId: defaultCat.id } : item));
//         setCategories(prev => prev.filter(c => c.id !== categoryId));
//         return { success: true, message: 'Category deleted.' };
//     };

//     // Cart
//     const addToCart = (item) => addToCartWithQuantity(item, 1);
//     const addToCartWithQuantity = (item, quantity) => {
//         setCart(prev => {
//             const existing = prev.find(ci => ci.item.id === item.id);
//             if (existing) return prev.map(ci => ci.item.id === item.id ? { ...ci, quantity: ci.quantity + quantity } : ci);
//             return [...prev, { item, quantity }];
//         });
//     };
//     const removeFromCart = (itemId) => setCart(prev => prev.filter(ci => ci.item.id !== itemId));
//     const updateCartQuantity = (itemId, quantity) => {
//         if (quantity <= 0) removeFromCart(itemId);
//         else setCart(prev => prev.map(ci => ci.item.id === itemId ? { ...ci, quantity } : ci));
//     };
//     const clearCart = () => setCart([]);
//     const cartTotal = cart.reduce((sum, { item, quantity }) => sum + item.price * quantity, 0);

//     // Orders
//     const placeOrder = async (paymentDetails) => {
//         if (!currentUser) return { success: false, error: 'User not logged in' };
//         if (cart.length === 0) return { success: false, error: 'Cart is empty' };

//         const newOrder = {
//             id: `order-${Date.now()}`,
//             userId: currentUser.id,
//             items: cart,
//             total: cartTotal,
//             status: 'Pending',
//             orderDate: new Date().toISOString(),
//             customerName: currentUser.name,
//         };
//         setOrders(prev => [...prev, newOrder]);
//         clearCart();
//         return { success: true, order: newOrder };
//     };
//     const updateOrderStatus = async (orderId, status) => {
//         setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
//         return { success: true, message: 'Order status updated' };
//     };
//     const deleteOrder = async (orderId) => {
//         setOrders(prev => prev.filter(o => o.id !== orderId));
//         return { success: true, message: 'Order deleted' };
//     };

//     // Favorites
//     const toggleFavorite = (itemId) => {
//         setFavorites(prev => prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId]);
//     };
//     const isFavorite = (itemId) => favorites.includes(itemId);

//     return (
//         <AppContext.Provider value={{
//             currentUser, users, menuItems, categories, orders, cart, favorites, mealPlan,
//             isLoading: isLoading || isFetchingRecs,
//             cartTotal,
//             login, logout, register, registerCaterer, resetPassword,   // <--- updated here
//             addUser, updateUser, deleteUser,
//             addMenuItem, updateMenuItem, deleteMenuItem,
//             addCategory, updateCategory, deleteCategory,
//             addToCart, addToCartWithQuantity, removeFromCart, updateCartQuantity, clearCart,
//             placeOrder, updateOrderStatus, deleteOrder,
//             toggleFavorite, isFavorite,
//             generateMealPlan, clearMealPlan,
//         }}>
//             {children}
//         </AppContext.Provider>
//     );
// };

// export const useAppContext = () => {
//     const context = useContext(AppContext);
//     if (!context) throw new Error('useAppContext must be used within AppProvider');
//     return context;
// };




















// // src/context/AppContext.jsx
// import React, { createContext, useContext, useState, useEffect } from 'react';
// import { MOCK_USERS, MOCK_CATEGORIES, MOCK_MENU_ITEMS, MOCK_ORDERS } from '../constants';

// const AppContext = createContext();
// const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

// export const AppProvider = ({ children }) => {
//     const [isLoading, setIsLoading] = useState(true);
//     const [isFetchingRecs, setIsFetchingRecs] = useState(false);
//     const [currentUser, setCurrentUser] = useState(null);
//     const [users, setUsers] = useState([]);
//     const [menuItems, setMenuItems] = useState([]);
//     const [categories, setCategories] = useState([]);
//     const [orders, setOrders] = useState([]);
//     const [cart, setCart] = useState([]);
//     const [favorites, setFavorites] = useState([]);
//     const [mealPlan, setMealPlan] = useState([]);

//     // Load data from localStorage (fallback)
//     useEffect(() => {
//         setIsLoading(true);
//         try {
//             const db = localStorage.getItem('gourmetgo_db');
//             let data;
//             if (db) {
//                 data = JSON.parse(db);
//             } else {
//                 data = {
//                     users: MOCK_USERS,
//                     menuItems: MOCK_MENU_ITEMS,
//                     categories: MOCK_CATEGORIES,
//                     orders: MOCK_ORDERS,
//                 };
//             }
//             setUsers(data.users || []);
//             setMenuItems(data.menuItems || []);
//             setCategories(data.categories || []);
//             setOrders(data.orders || []);

//             const userId = sessionStorage.getItem('userId');
//             if (userId) {
//                 const user = data.users.find(u => u.id === userId);
//                 if (user) {
//                     setCurrentUser(user);
//                     setCart(user.cart || []);
//                     setFavorites(user.favorites || []);
//                 } else {
//                     sessionStorage.removeItem('userId');
//                 }
//             }
//         } catch (err) {
//             console.error('Failed to load data from localStorage', err);
//         } finally {
//             setIsLoading(false);
//         }
//     }, []);

//     // Save to localStorage as fallback
//     useEffect(() => {
//         if (!isLoading) {
//             const updatedUsers = currentUser
//                 ? users.map(u => u.id === currentUser.id ? { ...u, cart, favorites } : u)
//                 : users;
//             localStorage.setItem('gourmetgo_db', JSON.stringify({
//                 users: updatedUsers,
//                 menuItems,
//                 categories,
//                 orders,
//             }));
//         }
//     }, [users, menuItems, categories, orders, cart, favorites, currentUser, isLoading]);

//     // ---------------------------
//     // Meal Plan
//     const clearMealPlan = () => setMealPlan([]);

//     const generateMealPlan = async (budget) => {
//         if (!currentUser || currentUser.role !== 'CUSTOMER' || menuItems.length === 0) return;
//         setIsFetchingRecs(true);
//         try {
//             const userOrders = orders.filter(o => o.userId === currentUser.id);
//             const favoriteItems = menuItems.filter(item => favorites.includes(item.id));
//             const orderedItems = userOrders.flatMap(o => o.items.map(ci => ci.item));
//             const preferredItems = [...favoriteItems, ...orderedItems];
//             const uniqueNames = [...new Set(preferredItems.map(i => i.name))];
//             const potentialMenu = menuItems.filter(i => !uniqueNames.includes(i.name));
//             const menuToUse = potentialMenu.length > 0 ? potentialMenu : menuItems;

//             // If backend AI service is available:
//             // const recommendedNames = await geminiService.getMealPlan(uniqueNames, menuToUse, budget);
//             // const recommendedItems = menuItems
//             //     .filter(i => recommendedNames.includes(i.name))
//             //     .sort((a, b) => recommendedNames.indexOf(a.name) - recommendedNames.indexOf(b.name));
//             // setMealPlan(recommendedItems);

//         } catch (err) {
//             console.error('Failed to generate meal plan', err);
//             setMealPlan([]);
//         } finally {
//             setIsFetchingRecs(false);
//         }
//     };

//     // ---------------------------
//     // Auth - Backend Safe
//     const login = async (email, password) => {
//         try {
//             const res = await fetch(`${BACKEND_URL}/auth/login`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify({ email, password }),
//             });
//             const data = await res.json();
//             if (res.ok) {
//                 setCurrentUser(data.user);
//                 setCart(data.user.cart || []);
//                 setFavorites(data.user.favorites || []);
//                 sessionStorage.setItem('userId', data.user.id);
//                 return { success: true, user: data.user };
//             } else {
//                 return { success: false, message: data.message || 'Login failed.' };
//             }
//         } catch (err) {
//             console.error(err);
//             return { success: false, message: 'Login failed.' };
//         }
//     };

//     const logout = () => {
//         setCurrentUser(null);
//         setCart([]);
//         setFavorites([]);
//         setMealPlan([]);
//         sessionStorage.removeItem('userId');
//     };

//     const register = async (userData) => {
//         try {
//             const res = await fetch(`${BACKEND_URL}/auth/register`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify(userData),
//             });
//             const data = await res.json();
//             if (res.ok) {
//                 setCurrentUser(data.user);
//                 setCart([]);
//                 setFavorites([]);
//                 sessionStorage.setItem('userId', data.user.id);
//                 return { success: true, user: data.user };
//             } else {
//                 return { success: false, message: data.message || 'Registration failed.' };
//             }
//         } catch (err) {
//             console.error(err);
//             return { success: false, message: 'Registration failed.' };
//         }
//     };

//     const registerCaterer = async (catererData) => {
//         try {
//             const res = await fetch(`${BACKEND_URL}/auth/register-caterer`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify(catererData),
//             });
//             const data = await res.json();
//             if (res.ok) {
//                 setCurrentUser(data.user);
//                 setCart([]);
//                 setFavorites([]);
//                 sessionStorage.setItem('userId', data.user.id);
//                 return { success: true, user: data.user };
//             } else {
//                 return { success: false, message: data.message || 'Caterer registration failed.' };
//             }
//         } catch (err) {
//             console.error(err);
//             return { success: false, message: 'Caterer registration failed.' };
//         }
//     };

//     const resetPassword = async (email, newPassword) => {
//         try {
//             const res = await fetch(`${BACKEND_URL}/auth/reset-password`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify({ email, newPassword }),
//             });
//             const data = await res.json();
//             if (res.ok) return { success: true, message: data.message };
//             return { success: false, message: data.message || 'Password reset failed.' };
//         } catch (err) {
//             console.error(err);
//             return { success: false, message: 'Password reset failed.' };
//         }
//     };

//     // ---------------------------
//     // Users management (local fallback)
//     const addUser = async (userData) => {
//         const exists = users.find(u => u.email.toLowerCase() === userData.email.toLowerCase());
//         if (exists) return { success: false, message: 'Email already exists.' };
//         const newUser = { ...userData, id: `user-${Date.now()}` };
//         setUsers(prev => [...prev, newUser]);
//         return { success: true, message: 'User added successfully.' };
//     };

//     const updateUser = async (updatedUser) => {
//         setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
//         if (currentUser?.id === updatedUser.id) setCurrentUser(updatedUser);
//         return { success: true, message: 'User updated successfully.' };
//     };

//     const deleteUser = async (userId) => {
//         const u = users.find(u => u.id === userId);
//         if (!u) return { success: false, message: 'User not found.' };
//         if (u.role === 'CUSTOMER' && orders.some(o => o.userId === userId)) {
//             return { success: false, message: `Cannot delete customer "${u.name}" with orders.` };
//         }
//         setUsers(prev => prev.filter(u => u.id !== userId));
//         return { success: true, message: 'User deleted successfully.' };
//     };

//     // ---------------------------
//     // Menu management
//     const addMenuItem = async (itemData) => {
//         const newItem = { ...itemData, id: `item-${Date.now()}` };
//         setMenuItems(prev => [...prev, newItem]);
//         return { success: true, message: 'Item added successfully.' };
//     };

//     const updateMenuItem = async (updatedItem) => {
//         setMenuItems(prev => prev.map(i => i.id === updatedItem.id ? updatedItem : i));
//         setCart(prev => prev.map(ci => ci.item.id === updatedItem.id ? { ...ci, item: updatedItem } : ci));
//         return { success: true, message: 'Item updated successfully.' };
//     };

//     const deleteMenuItem = async (itemId) => {
//         setMenuItems(prev => prev.filter(i => i.id !== itemId));
//         setCart(prev => prev.filter(ci => ci.item.id !== itemId));
//         setFavorites(prev => prev.filter(id => id !== itemId));
//         return { success: true, message: 'Item deleted successfully.' };
//     };

//     // ---------------------------
//     // Category management
//     const addCategory = async (name) => {
//         if (categories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
//             return { success: false, message: 'Category exists.' };
//         }
//         const newCategory = { name, id: `cat-${Date.now()}` };
//         setCategories(prev => [...prev, newCategory]);
//         return { success: true, message: 'Category added.' };
//     };

//     const updateCategory = async (updatedCategory) => {
//         if (categories.some(c => c.name.toLowerCase() === updatedCategory.name.toLowerCase() && c.id !== updatedCategory.id)) {
//             return { success: false, message: 'Category name exists.' };
//         }
//         setCategories(prev => prev.map(c => c.id === updatedCategory.id ? updatedCategory : c));
//         return { success: true, message: 'Category updated.' };
//     };

//     const deleteCategory = async (categoryId) => {
//         if (categories.length <= 1) return { success: false, message: 'Cannot delete last category.' };
//         const defaultCat = categories.find(c => c.id !== categoryId);
//         setMenuItems(prev => prev.map(item => item.categoryId === categoryId ? { ...item, categoryId: defaultCat.id } : item));
//         setCategories(prev => prev.filter(c => c.id !== categoryId));
//         return { success: true, message: 'Category deleted.' };
//     };

//     // ---------------------------
//     // Cart
//     const addToCart = (item) => addToCartWithQuantity(item, 1);
//     const addToCartWithQuantity = (item, quantity) => {
//         setCart(prev => {
//             const existing = prev.find(ci => ci.item.id === item.id);
//             if (existing) return prev.map(ci => ci.item.id === item.id ? { ...ci, quantity: ci.quantity + quantity } : ci);
//             return [...prev, { item, quantity }];
//         });
//     };
//     const removeFromCart = (itemId) => setCart(prev => prev.filter(ci => ci.item.id !== itemId));
//     const updateCartQuantity = (itemId, quantity) => {
//         if (quantity <= 0) removeFromCart(itemId);
//         else setCart(prev => prev.map(ci => ci.item.id === itemId ? { ...ci, quantity } : ci));
//     };
//     const clearCart = () => setCart([]);
//     const cartTotal = cart.reduce((sum, { item, quantity }) => sum + item.price * quantity, 0);

//     // ---------------------------
//     // Orders
//     const placeOrder = async (paymentDetails) => {
//         if (!currentUser) return { success: false, error: 'User not logged in' };
//         if (cart.length === 0) return { success: false, error: 'Cart is empty' };

//         const newOrder = {
//             id: `order-${Date.now()}`,
//             userId: currentUser.id,
//             items: cart,
//             total: cartTotal,
//             status: 'Pending',
//             orderDate: new Date().toISOString(),
//             customerName: currentUser.name,
//         };
//         setOrders(prev => [...prev, newOrder]);
//         clearCart();
//         return { success: true, order: newOrder };
//     };

//     const updateOrderStatus = async (orderId, status) => {
//         setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
//         return { success: true, message: 'Order status updated' };
//     };

//     const deleteOrder = async (orderId) => {
//         setOrders(prev => prev.filter(o => o.id !== orderId));
//         return { success: true, message: 'Order deleted' };
//     };

//     // ---------------------------
//     // Favorites
//     const toggleFavorite = (itemId) => {
//         setFavorites(prev => prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId]);
//     };
//     const isFavorite = (itemId) => favorites.includes(itemId);

//     return (
//         <AppContext.Provider value={{
//             currentUser, users, menuItems, categories, orders, cart, favorites, mealPlan,
//             isLoading: isLoading || isFetchingRecs,
//             cartTotal,
//             login, logout, register, registerCaterer, resetPassword,
//             addUser, updateUser, deleteUser,
//             addMenuItem, updateMenuItem, deleteMenuItem,
//             addCategory, updateCategory, deleteCategory,
//             addToCart, addToCartWithQuantity, removeFromCart, updateCartQuantity, clearCart,
//             placeOrder, updateOrderStatus, deleteOrder,
//             toggleFavorite, isFavorite,
//             generateMealPlan, clearMealPlan,
//         }}>
//             {children}
//         </AppContext.Provider>
//     );
// };

// export const useAppContext = () => {
//     const context = useContext(AppContext);
//     if (!context) throw new Error('useAppContext must be used within AppProvider');
//     return context;
// };





















































// import React, { createContext, useContext, useState, useEffect } from 'react';
// import { MOCK_USERS, MOCK_CATEGORIES, MOCK_MENU_ITEMS, MOCK_ORDERS } from '../constants';

// const AppContext = createContext();
// const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

// export const AppProvider = ({ children }) => {
// const [isLoading, setIsLoading] = useState(true);
// const [isFetchingRecs, setIsFetchingRecs] = useState(false);
// const [currentUser, setCurrentUser] = useState(null);
// const [users, setUsers] = useState([]);
// const [menuItems, setMenuItems] = useState([]);
// const [categories, setCategories] = useState([]);
// const [orders, setOrders] = useState([]);
// const [cart, setCart] = useState([]);
// const [favorites, setFavorites] = useState([]);
// const [mealPlan, setMealPlan] = useState([]);


// // Load localStorage fallback  
// useEffect(() => {  
//     setIsLoading(true);  
//     try {  
//         const db = localStorage.getItem('gourmetgo_db');  
//         let data = db ? JSON.parse(db) : {  
//             users: MOCK_USERS,  
//             menuItems: MOCK_MENU_ITEMS,  
//             categories: MOCK_CATEGORIES,  
//             orders: MOCK_ORDERS,  
//         };  
//         setUsers(data.users || []);  
//         setMenuItems(data.menuItems || []);  
//         setCategories(data.categories || []);  
//         setOrders(data.orders || []);  

//         const userId = sessionStorage.getItem('userId');  
//         if (userId) {  
//             const user = data.users.find(u => u.id === userId);  
//             if (user) {  
//                 setCurrentUser(user);  
//                 setCart(user.cart || []);  
//                 setFavorites(user.favorites || []);  
//             } else {  
//                 sessionStorage.removeItem('userId');  
//             }  
//         }  
//     } catch (err) {  
//         console.error('Failed to load data from localStorage', err);  
//     } finally {  
//         setIsLoading(false);  
//     }  
// }, []);  

// useEffect(() => {  
//     if (!isLoading) {  
//         const updatedUsers = currentUser  
//             ? users.map(u => u.id === currentUser.id ? { ...u, cart, favorites } : u)  
//             : users;  
//         localStorage.setItem('gourmetgo_db', JSON.stringify({ users: updatedUsers, menuItems, categories, orders }));  
//     }  
// }, [users, menuItems, categories, orders, cart, favorites, currentUser, isLoading]);  

// // ---------------------------  
// // Backend Safe Auth Functions  

// const loginUser = async (email, password, type = 'user') => {  
//     let route = '/api/auth/login';  
//     if (type === 'admin') route = '/api/admin/login';  
//     if (type === 'caterer') route = '/api/caterers/login';  

//     try {  
//             console.log("FINAL URL:", `${BACKEND_URL}${route}`);
//         const res = await fetch(`${BACKEND_URL}${route}`, {  
//             method: 'POST',  
//             headers: { 'Content-Type': 'application/json' },  
//             body: JSON.stringify({ email, password }),  
//         });  
//         const data = await res.json();  
// if (res.ok) {
//     const userData = data.user || { email };

//     const userId = userData.id || userData._id || email;  // fix
//     const finalUser = { ...userData, id: userId };

//     setCurrentUser(finalUser);
//     setCart(userData.cart || []);
//     setFavorites(userData.favorites || []);
//     sessionStorage.setItem('userId', userId);

//     return { 
//         success: true, 
//         user: finalUser, 
//         message: data.message || 'Login successful.' 
//     };
// }

 
//         return { success: false, message: data.message || 'Login failed.' };  
//     } catch (err) {  
//         console.error(err);  
//         return { success: false, message: 'Login failed.' };  
//     }  
// };  

// const registerUser = async (userData, type = 'user') => {
//     let route = '/api/auth/register';
//     if (type === 'admin') route = '/api/admin/register';
//     if (type === 'caterer') route = '/api/caterers/register';

//     try {
//         const res = await fetch(`${BACKEND_URL}${route}`, {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify(userData),
//         });
//         const data = await res.json();

// if (res.ok) {
//     const uData = data.user || userData;
//     const userId = uData.id || uData._id || uData.email;

//     const finalUser = { ...uData, id: userId };

//     setCurrentUser(finalUser);
//     setCart([]);
//     setFavorites([]);
//     sessionStorage.setItem('userId', userId);

//     return { 
//         success: true, 
//         user: finalUser, 
//         message: data.message || 'Registration successful.' 
//     };
// }


//         return { success: false, message: data.message || 'Registration failed.' };
//     } catch (err) {
//         console.error(err);
//         return { success: false, message: 'Registration failed.' };
//     }
// };

// const logout = () => {  
//     setCurrentUser(null);  
//     setCart([]);  
//     setFavorites([]);  
//     setMealPlan([]);  
//     sessionStorage.removeItem('userId');  
// };  

// // ---------------------------  
// // Cart, Orders, Favorites - Local Fallback  

// const addToCartWithQuantity = (item, quantity) => {  
//     setCart(prev => {  
//         const existing = prev.find(ci => ci.item.id === item.id);  
//         if (existing) return prev.map(ci => ci.item.id === item.id ? { ...ci, quantity: ci.quantity + quantity } : ci);  
//         return [...prev, { item, quantity }];  
//     });  
// };  

// const toggleFavorite = (itemId) => {  
//     setFavorites(prev => prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId]);  
// };  

// const isFavorite = (itemId) => favorites.includes(itemId);  

// // ---------------------------  
// return (  
//     <AppContext.Provider value={{  
//         currentUser, users, menuItems, categories, orders, cart, favorites, mealPlan,  
//         isLoading: isLoading || isFetchingRecs,  
//         login: loginUser,  
//         register: registerUser,  
//         logout,  
//         addToCartWithQuantity,  
//         toggleFavorite,  
//         isFavorite  
//     }}>  
//         {children}  
//     </AppContext.Provider>  
// );  

// };

// export const useAppContext = () => {
// const context = useContext(AppContext);
// if (!context) throw new Error('useAppContext must be used within AppProvider');
// return context;
// };





























import React, { createContext, useContext, useState, useEffect } from 'react';
import { MOCK_USERS, MOCK_CATEGORIES, MOCK_MENU_ITEMS, MOCK_ORDERS } from '../constants';

const AppContext = createContext();
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '[http://localhost:5000](http://localhost:5000)';

export const AppProvider = ({ children }) => {
const [isLoading, setIsLoading] = useState(true);
const [isFetchingRecs, setIsFetchingRecs] = useState(false);
const [currentUser, setCurrentUser] = useState(null);
const [users, setUsers] = useState([]);
const [menuItems, setMenuItems] = useState([]);
const [categories, setCategories] = useState([]);
const [orders, setOrders] = useState([]);
const [cart, setCart] = useState([]);
const [favorites, setFavorites] = useState([]);
const [mealPlan, setMealPlan] = useState([]);


// Load localStorage fallback  
useEffect(() => {  
    setIsLoading(true);  
    try {  
        const db = localStorage.getItem('gourmetgo_db');  
        let data = db ? JSON.parse(db) : {  
            users: MOCK_USERS,  
            menuItems: MOCK_MENU_ITEMS,  
            categories: MOCK_CATEGORIES,  
            orders: MOCK_ORDERS,  
        };  
        setUsers(data.users || []);  
        setMenuItems(data.menuItems || []);  
        setCategories(data.categories || []);  
        setOrders(data.orders || []);  

        const userId = sessionStorage.getItem('userId');  
        if (userId) {  
            const user = data.users.find(u => u.id === userId);  
            if (user) {  
                setCurrentUser(user);  
                setCart(user.cart || []);  
                setFavorites(user.favorites || []);  
            } else {  
                sessionStorage.removeItem('userId');  
            }  
        }  
    } catch (err) {  
        console.error('Failed to load data from localStorage', err);  
    } finally {  
        setIsLoading(false);  
    }  
}, []);  

useEffect(() => {  
    if (!isLoading) {  
        const updatedUsers = currentUser  
            ? users.map(u => u.id === currentUser.id ? { ...u, cart, favorites } : u)  
            : users;  
        localStorage.setItem('gourmetgo_db', JSON.stringify({ users: updatedUsers, menuItems, categories, orders }));  
    }  
}, [users, menuItems, categories, orders, cart, favorites, currentUser, isLoading]);  

// ---------------------------  
// Backend Safe Auth Functions  

const loginUser = async (email, password, type = 'user') => {  
    let route = '/api/auth/login';  
    if (type === 'admin') route = '/api/admin/login';  
    if (type === 'caterer') route = '/api/caterers/login';  

    try {  
        console.log("FINAL URL:", `${BACKEND_URL}${route}`);  
        const res = await fetch(`${BACKEND_URL}${route}`, {  
            method: 'POST',  
            headers: { 'Content-Type': 'application/json' },  
            body: JSON.stringify({ email, password }),  
        });  
        const data = await res.json();  
         console.log("Login response raw:", JSON.stringify(data, null, 2)); //new
           
        if (res.ok) {  
            // const userData = data.user || { email };  
            const userData = data.caterer || data.user || { email };//new

            const userId = userData.id || userData._id || email;  
            
            // const finalUser = { ...userData, id: userId };  
            const finalUser = { ...userData, id: userId, role: userData.role || (type === 'caterer' ? 'CATERER' : type) };



            setCurrentUser(finalUser);  
            setCart(userData.cart || []);  
            setFavorites(userData.favorites || []);  
            sessionStorage.setItem('userId', userId);  

            return { success: true, user: finalUser, message: data.message || 'Login successful.' };  
        }  

        return { success: false, message: data.message || 'Login failed.' };  
    } catch (err) {  
        console.error(err);  
        return { success: false, message: 'Login failed.' };  
    }  
};  

const registerUser = async (userData, type = 'user') => {  
    let route = '/api/auth/register';  
    if (type === 'admin') route = '/api/admin/register';  
    if (type === 'caterer') route = '/api/caterers/register';  

    try {  
        const res = await fetch(`${BACKEND_URL}${route}`, {  
            method: 'POST',  
            headers: { 'Content-Type': 'application/json' },  
            body: JSON.stringify(userData),  
        });  
        const data = await res.json();  
        

        if (res.ok) {  
            const uData = data.user || userData;  
            const userId = uData.id || uData._id || uData.email;  
            // const finalUser = { ...uData, id: userId };  
             const finalUser = { ...userData, id: userId, role: userData.role || (type === 'caterer' ? 'CATERER' : type) };

            setCurrentUser(finalUser);  
            setCart([]);  
            setFavorites([]);  
            sessionStorage.setItem('userId', userId);  

            return { success: true, user: finalUser, message: data.message || 'Registration successful.' };  
        }  

        return { success: false, message: data.message || 'Registration failed.' };  
    } catch (err) {  
        console.error(err);  
        return { success: false, message: 'Registration failed.' };  
    }  
};  

// Caterer wrapper functions  
const loginCaterer = async (email, password) => loginUser(email, password, 'caterer');  
const registerCaterer = async (catererData) => registerUser(catererData, 'caterer');  

const logout = () => {  
    setCurrentUser(null);  
    setCart([]);  
    setFavorites([]);  
    setMealPlan([]);  
    sessionStorage.removeItem('userId');  
};  

// ---------------------------  
// Cart, Orders, Favorites - Local Fallback  

const addToCartWithQuantity = (item, quantity) => {  
    setCart(prev => {  
        const existing = prev.find(ci => ci.item.id === item.id);  
        if (existing) return prev.map(ci => ci.item.id === item.id ? { ...ci, quantity: ci.quantity + quantity } : ci);  
        return [...prev, { item, quantity }];  
    });  
};  

const toggleFavorite = (itemId) => {  
    setFavorites(prev => prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId]);  
};  

const isFavorite = (itemId) => favorites.includes(itemId); 









//new

// Add Menu Item
const addMenuItem = async (itemData) => {
    try {
        const res = await fetch(`${BACKEND_URL}/api/menu/add`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(itemData),
        });
        const data = await res.json();
        if (res.ok) {
            setMenuItems(prev => [...prev, data.menuItem]);
            return { success: true, message: 'Item added successfully' };
        }
        return { success: false, message: data.message || 'Failed to add item' };
    } catch (err) {
        console.error(err);
        return { success: false, message: 'Server error' };
    }
};

// Delete Menu Item
const deleteMenuItem = async (itemId) => {
    try {
        const res = await fetch(`${BACKEND_URL}/api/menu/delete/${itemId}`, {
            method: 'DELETE',
        });
        const data = await res.json();
        if (res.ok) {
            setMenuItems(prev => prev.filter(item => item._id !== itemId));
            return { success: true, message: 'Item deleted successfully' };
        }
        return { success: false, message: data.message || 'Failed to delete item' };
    } catch (err) {
        console.error(err);
        return { success: false, message: 'Server error' };
    }
};










return (  
    <AppContext.Provider value={{  
        currentUser, users, menuItems, categories, orders, cart, favorites, mealPlan,  
        isLoading: isLoading || isFetchingRecs,  
        login: loginUser,  
        register: registerUser,  
        loginCaterer,  
        registerCaterer,  
        logout,  
        addToCartWithQuantity,  
        toggleFavorite,  
        isFavorite  ,



    addMenuItem,
    deleteMenuItem,
        

    }}>  
        {children}  
    </AppContext.Provider>  
);  

};

export const useAppContext = () => {
const context = useContext(AppContext);
if (!context) throw new Error('useAppContext must be used within AppProvider');
return context;
};


















































































