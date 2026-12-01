
<script setup>
import { ref, onMounted } from "vue";
import { useOrderStore } from "./stores/orderStore";
import ProductionChart from "./ProductionChart.vue";

const orderStore = useOrderStore();

const loginForm = ref({
        username: "",
        password: ""
});

const form = ref({
        productName: "",
        quantity: 1,
        dueDate: ""
});

async function handleLogin() {
        const success = await orderStore.login(
            loginForm.value.username,
            loginForm.value.password
        );

        if (success) {
            loginForm.value.password = "";
        }
}

async function createOrder() {
        const success = await orderStore.createOrder({
            productName: form.value.productName,
            quantity: Number(form.value.quantity),
            dueDate: form.value.dueDate
        });

        if (success) {
            form.value = {
                productName: "",
                quantity: 1,
                dueDate: ""
            };
        }
}

async function updateStatus(order, event) {
        await orderStore.updateStatus(
            order.id,
            event.target.value
        );
}

function handleLogout() {
        orderStore.logout();

        loginForm.value = {
            username: "",
            password: ""
        };
}

onMounted(() => {
        if (orderStore.isLoggedIn) {
            orderStore.fetchOrders();
        }
});
</script>

<template>
    <main class="dashboard">

        <!-- LOGIN SCREEN -->
        <section v-if="!orderStore.isLoggedIn" class="login-wrapper">
            <div class="login-card">
                <div class="login-icon">🏭</div>
                <h1>SuDu AI</h1>
                <h2>Production Dashboard</h2>

                <p class="login-subtitle">
                    Sign in to manage your production orders
                </p>

                <form @submit.prevent="handleLogin">
                    <label>Username</label>
                    <input v-model.trim="loginForm.username"
                           placeholder="Enter username"
                           required />

                    <label>Password</label>
                    <input v-model="loginForm.password"
                           type="password"
                           placeholder="Enter password"
                           required />

                    <button type="submit" class="login-btn">
                        Login →
                    </button>
                </form>

                <p v-if="orderStore.error" class="error" role="alert">
                    {{ orderStore.error }}
                </p>

                <p class="login-footer">
                    Secure Production Management
                </p>
            </div>
        </section>

        <!-- DASHBOARD -->
        <template v-else>

            <!-- HEADER -->
            <header class="topbar">
                <div>
                    <h1>🏭 SuDu AI Production Dashboard</h1>
                    <p>Welcome, {{ orderStore.username }}</p>
                    <span class="live">● Live Dashboard</span>
                </div>

                <button class="logout-btn" @click="handleLogout">
                    ↪ Logout
                </button>
            </header>

            <!-- SUMMARY CARDS -->
            <section class="summary">

                <div class="summary-card total">
                    <span>Total Orders</span>
                    <h2>{{ orderStore.totalOrders }}</h2>
                    <p>All production orders</p>
                </div>

                <div class="summary-card pending">
                    <span>Pending</span>
                    <h2>{{ orderStore.pendingOrders }}</h2>
                    <p>Waiting to start</p>
                </div>

                <div class="summary-card progress">
                    <span>In Progress</span>
                    <h2>{{ orderStore.inProgressOrders }}</h2>
                    <p>Currently processing</p>
                </div>

                <div class="summary-card completed">
                    <span>Completed</span>
                    <h2>{{ orderStore.completedOrders }}</h2>
                    <p>Successfully completed</p>
                </div>

                <div class="summary-card overdue">
                    <span>Overdue Orders</span>
                    <h2>{{ orderStore.overdueOrders }}</h2>
                    <p>Past due date</p>
                </div>

            </section>

            <!-- PRODUCTION ANALYTICS -->
            <section class="chart-panel">
                <div class="section-heading">
                    <h2>📊 Production Analytics</h2>
                    <p>Overview of production order status</p>
                </div>

                <ProductionChart :orders="orderStore.orders" />
            </section>

            <!-- CREATE ORDER -->
            <section class="form-panel">
                <div class="section-heading">
                    <h2>➕ Create Production Order</h2>
                    <p>Add a new production order</p>
                </div>

                <form @submit.prevent="createOrder">
                    <input v-model.trim="form.productName"
                           placeholder="Product Name"
                           aria-label="Product name"
                           required />

                    <input v-model.number="form.quantity"
                           type="number"
                           min="1"
                           step="1"
                           placeholder="Quantity"
                           aria-label="Quantity"
                           required />

                    <input v-model="form.dueDate"
                           type="date"
                           aria-label="Due date"
                           required />

                    <button type="submit"
                            class="create-btn"
                            :disabled="orderStore.loading">
                        + Create Order
                    </button>
                </form>
            </section>

            <!-- ERROR AND SUCCESS -->
            <p v-if="orderStore.error" class="error" role="alert">
                {{ orderStore.error }}
            </p>

            <p v-if="orderStore.successMessage" class="success" role="status">
                {{ orderStore.successMessage }}
            </p>

            <!-- PRODUCTION ORDERS TABLE -->
            <section class="table-panel">
                <div class="section-heading">
                    <h2>📋 Production Orders</h2>
                    <p>Monitor and update your production activities</p>
                </div>

                <p v-if="orderStore.loading" class="loading">
                    Loading orders...
                </p>

                <div class="table-scroll">
                    <table>
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Product Name</th>
                                <th>Quantity</th>
                                <th>Status</th>
                                <th>Due Date</th>
                                <th>AI Priority</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr v-for="order in orderStore.orders"
                                :key="order.id">
                                <td>{{ order.id }}</td>

                                <td class="product-name">
                                    {{ order.productName }}
                                </td>

                                <td>{{ order.quantity }}</td>

                                <td>
                                    <select :value="order.status"
                                            :aria-label="`Status for order ${order.id}`"
                                            :class="{
                                            'status-pending': order.status === 'Pending',
                                            'status-progress': order.status === 'In Progress',
                                            'status-completed': order.status === 'Completed'
                                        }"
                                            @change="updateStatus(order, $event)">
                                        <option>Pending</option>
                                        <option>In Progress</option>
                                        <option>Completed</option>
                                    </select>
                                </td>

                                <td>{{ order.dueDate }}</td>

                                <td>
                                    <span class="priority-badge"
                                          :class="`priority-${(order.priority || 'low').toLowerCase()}`">
                                        {{ order.priority || 'Low' }}
                                    </span>
                                </td>
                            </tr>

                            <tr v-if="
                                    !orderStore.loading &&
                                    orderStore.orders.length === 0
                                ">
                                <td colspan="6" class="empty">
                                    No production orders found.
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>

            <!-- FOOTER -->
            <footer class="footer">
                SuDu AI Production Management System · Dashboard
            </footer>

        </template>
    </main>
</template>

<style>
    * {
        box-sizing: border-box;
    }

    body {
        margin: 0;
        font-family: "Segoe UI", Arial, sans-serif;
        background: #f2f5fc;
        color: #26334d;
    }

    .dashboard {
        min-height: 100vh;
        padding: 18px;
    }

    /* LOGIN */

    .login-wrapper {
        min-height: 90vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #283c86, #45a247);
        border-radius: 20px;
        padding: 20px;
    }

    .login-card {
        width: 100%;
        max-width: 420px;
        background: white;
        padding: 35px;
        border-radius: 20px;
        text-align: center;
        box-shadow: 0 15px 40px rgba(0, 0, 0, 0.2);
    }

    .login-icon {
        font-size: 45px;
    }

    .login-card h1 {
        color: #3446a5;
        margin-bottom: 5px;
    }

    .login-card h2 {
        margin-top: 5px;
    }

    .login-subtitle {
        color: #718096;
        margin-bottom: 22px;
    }

    .login-card form {
        display: flex;
        flex-direction: column;
        gap: 12px;
        text-align: left;
    }

    .login-card label {
        font-weight: 600;
    }

    .login-card input {
        width: 100%;
    }

    .login-btn {
        background: linear-gradient(135deg, #3446a5, #7355d8);
        color: white;
        margin-top: 12px;
    }

    .login-footer {
        color: #8993a8;
        font-size: 12px;
        margin-top: 22px;
    }

    /* HEADER */

    .topbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 20px;
        padding: 18px 25px;
        color: white;
        border-radius: 15px;
        background: linear-gradient(120deg, #283c86, #6a42c2, #8e44ad);
        box-shadow: 0 8px 20px rgba(57, 55, 140, 0.2);
    }

        .topbar h1 {
            margin: 0 0 6px;
            font-size: 25px;
        }

        .topbar p {
            margin: 0 0 8px;
            opacity: 0.9;
        }

    .live {
        display: inline-block;
        background: #d1fae5;
        color: #047857;
        padding: 6px 12px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: 700;
    }

    button {
        border: none;
        padding: 11px 18px;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 600;
        transition: 0.2s;
    }

        button:hover {
            transform: translateY(-2px);
            opacity: 0.92;
        }

        button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }

    .logout-btn {
        background: #ff5b65;
        color: white;
        min-width: 100px;
    }

    .create-btn {
        background: linear-gradient(135deg, #11998e, #38ef7d);
        color: white;
    }

    /* SUMMARY CARDS */

    .summary {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
        gap: 12px;
        margin: 15px 0;
    }

    .summary-card {
        padding: 15px;
        border-radius: 13px;
        background: white;
        box-shadow: 0 5px 16px rgba(30, 50, 90, 0.07);
        border-left: 5px solid;
    }

        .summary-card span {
            font-size: 13px;
            font-weight: 600;
            color: #65718a;
        }

        .summary-card h2 {
            font-size: 26px;
            margin: 8px 0 4px;
        }

        .summary-card p {
            font-size: 11px;
            color: #8993a8;
            margin: 0;
        }

    .total {
        border-color: #4c6fff;
    }

        .total h2 {
            color: #4c6fff;
        }

    .pending {
        border-color: #f0ad32;
    }

        .pending h2 {
            color: #e5a02b;
        }

    .progress {
        border-color: #2598d5;
    }

        .progress h2 {
            color: #2598d5;
        }

    .completed {
        border-color: #20ad78;
    }

        .completed h2 {
            color: #20ad78;
        }

    .overdue {
        border-color: #ed5965;
    }

        .overdue h2 {
            color: #ed5965;
        }

    /* PANELS */

    .form-panel,
    .table-panel,
    .chart-panel {
        background: white;
        padding: 18px;
        margin: 15px 0;
        border-radius: 13px;
        box-shadow: 0 5px 16px rgba(30, 50, 90, 0.06);
    }

    .section-heading h2 {
        margin: 0 0 5px;
        color: #3446a5;
        font-size: 19px;
    }

    .section-heading p {
        margin: 0 0 12px;
        color: #8791a5;
        font-size: 12px;
    }

    .form-panel form {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
    }

    /* INPUTS */

    input,
    select {
        padding: 10px 12px;
        border: 1px solid #dce2ee;
        border-radius: 8px;
        font-size: 13px;
        background: white;
        color: #26334d;
        min-width: 0;
    }

        input:focus,
        select:focus {
            outline: none;
            border-color: #6478e8;
            box-shadow: 0 0 0 3px rgba(100, 120, 232, 0.12);
        }

    /* ANALYTICS */

    .chart-panel {
        padding-bottom: 15px;
    }

    /* TABLE */

    .table-scroll {
        overflow-x: auto;
    }

    table {
        width: 100%;
        border-collapse: collapse;
        min-width: 750px;
    }

    th {
        background: #edf0ff;
        color: #3446a5;
        text-align: left;
        padding: 10px 12px;
        font-size: 12px;
    }

    td {
        padding: 10px 12px;
        border-bottom: 1px solid #edf0f5;
        font-size: 13px;
    }

    tbody tr:hover {
        background: #f8f9ff;
    }

    .product-name {
        font-weight: 600;
    }

    select {
        cursor: pointer;
        font-weight: 600;
    }

    /* STATUS BADGES */

    .status-pending {
        color: #a66b00;
        background: #fff4d6;
        border-color: #f3d58b;
    }

    .status-progress {
        color: #176d9c;
        background: #e0f3ff;
        border-color: #a6ddf7;
    }

    .status-completed {
        color: #087a4c;
        background: #ddf8eb;
        border-color: #a6e9c6;
    }

    /* PRIORITY BADGES */

    .priority-badge {
        display: inline-block;
        padding: 5px 11px;
        border-radius: 20px;
        font-size: 11px;
        font-weight: 700;
    }

    .priority-high {
        background: #ffe1e1;
        color: #c62828;
    }

    .priority-medium {
        background: #fff0cc;
        color: #a66b00;
    }

    .priority-low {
        background: #ddf8eb;
        color: #087a4c;
    }

    .empty {
        text-align: center;
        color: #8993a8;
        padding: 25px;
    }

    /* MESSAGES */

    .error {
        background: #ffe8e8;
        color: #bd3030;
        padding: 10px 14px;
        border-radius: 8px;
    }

    .success {
        background: #e0f8ec;
        color: #138452;
        padding: 10px 14px;
        border-radius: 8px;
    }

    .loading {
        color: #64748b;
        font-size: 13px;
    }

    /* FOOTER */

    .footer {
        text-align: center;
        color: #8993a8;
        padding: 12px;
        font-size: 11px;
    }

    /* RESPONSIVE */

    @media (max-width: 850px) {
        .form-panel form {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .summary {
            grid-template-columns: repeat(3, minmax(0, 1fr));
        }
    }

    @media (max-width: 600px) {
        .dashboard {
            padding: 10px;
        }

        .topbar {
            flex-direction: column;
            align-items: flex-start;
            padding: 18px;
        }

            .topbar h1 {
                font-size: 20px;
            }

        .summary {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 9px;
        }

        .summary-card {
            padding: 12px;
        }

        .form-panel form {
            grid-template-columns: 1fr;
        }

        .login-card {
            padding: 25px;
        }
    }
</style>
