
import { defineStore } from "pinia";
import { ref, computed } from "vue";

const API_URL = "http://localhost:5000/api/orders";
const AUTH_URL = "http://localhost:5000/api/auth";

function getAuthHeaders() {
    const token = localStorage.getItem("authToken");

    return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
    };
}

export const useOrderStore = defineStore("orders", () => {
    const orders = ref([]);
    const isLoggedIn = ref(!!localStorage.getItem("authToken"));
    const username = ref("");
    const loading = ref(false);
    const error = ref("");
    const successMessage = ref("");

    // Dashboard calculations
    const totalOrders = computed(() => orders.value.length);

    const pendingOrders = computed(() =>
        orders.value.filter(order => order.status === "Pending").length
    );

    const inProgressOrders = computed(() =>
        orders.value.filter(order => order.status === "In Progress").length
    );

    const completedOrders = computed(() =>
        orders.value.filter(order => order.status === "Completed").length
    );

    const overdueOrders = computed(() =>
        orders.value.filter(order =>
            order.status !== "Completed" &&
            new Date(`${order.dueDate}T00:00:00`) <
            new Date(new Date().toDateString())
        ).length
    );

    // User login
    async function login(usernameInput, password) {
        error.value = "";

        try {
            const response = await fetch(`${AUTH_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: usernameInput,
                    password
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Login failed");
            }

            localStorage.setItem("authToken", result.token);

            isLoggedIn.value = true;
            username.value = usernameInput;

            await fetchOrders();

            return true;

        } catch (err) {
            error.value = err.message;
            return false;
        }
    }

    // Fetch production orders
    async function fetchOrders() {
        loading.value = true;
        error.value = "";

        try {
            const response = await fetch(API_URL, {
                method: "GET",
                headers: getAuthHeaders()
            });

            if (!response.ok) {
                throw new Error("Unable to load production orders");
            }

            orders.value = await response.json();

        } catch (err) {
            error.value = err.message;

        } finally {
            loading.value = false;
        }
    }

    // Create production order
    async function createOrder(orderData) {
        error.value = "";
        successMessage.value = "";

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify(orderData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to create order");
            }

            await fetchOrders();

            successMessage.value =
                "Production order created successfully";

            return true;

        } catch (err) {
            error.value = err.message;
            return false;
        }
    }

    // Update production order status
    async function updateStatus(orderId, status) {
        error.value = "";
        successMessage.value = "";

        try {
            const response = await fetch(`${API_URL}/${orderId}`, {
                method: "PATCH",
                headers: getAuthHeaders(),
                body: JSON.stringify({ status })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to update order status");
            }

            await fetchOrders();

            successMessage.value =
                "Order status updated successfully";

            return true;

        } catch (err) {
            error.value = err.message;
            return false;
        }
    }

    function clearMessages() {
        error.value = "";
        successMessage.value = "";
    }

    function logout() {
        localStorage.removeItem("authToken");
        isLoggedIn.value = false;
        username.value = "";
        orders.value = [];
        error.value = "";
        successMessage.value = "";
    }

    // Expose store properties and functions
    return {
        orders,
        loading,
        error,
        successMessage,
        isLoggedIn,
        username,
        totalOrders,
        pendingOrders,
        inProgressOrders,
        completedOrders,
        overdueOrders,
        login,
        logout,
        fetchOrders,
        createOrder,
        updateStatus,
        clearMessages
    };
});
