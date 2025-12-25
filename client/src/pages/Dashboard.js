import React, { useState, useEffect } from "react";
import { Row, Col, Card, Table, Badge, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useAuth } from "../App";
import axios from "axios";
import toast from "react-hot-toast";

const Dashboard = () => {
  const { isAdmin } = useAuth();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0
  });
  const [recentProducts, setRecentProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [productsRes, ordersRes] = await Promise.all([
        axios.get("/api/products?limit=5&sort=-createdAt"),
        axios.get("/api/orders?limit=5&sort=-orderDate")
      ]);

      setRecentProducts(productsRes.data.products || []);
      setRecentOrders(ordersRes.data.orders || []);

      const pendingOrders = ordersRes.data.orders?.filter(order => order.status === "pending").length || 0;
      const completedOrders = ordersRes.data.orders?.filter(order => order.status === "completed").length || 0;

      setStats({
        totalProducts: productsRes.data.total || 0,
        totalOrders: ordersRes.data.total || 0,
        pendingOrders,
        completedOrders
      });
    } catch (error) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: "warning",
      completed: "success",
      cancelled: "danger",
      active: "success",
      inactive: "secondary"
    };
    
    return (
      <Badge bg={variants[status]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="h3 mb-4">Dashboard</h1>
      
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm">
            <Card.Body>
              <Card.Title>Total Products</Card.Title>
              <h2 className="text-primary">{stats.totalProducts}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm">
            <Card.Body>
              <Card.Title>Total Orders</Card.Title>
              <h2 className="text-success">{stats.totalOrders}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm">
            <Card.Body>
              <Card.Title>Pending Orders</Card.Title>
              <h2 className="text-warning">{stats.pendingOrders}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm">
            <Card.Body>
              <Card.Title>Completed Orders</Card.Title>
              <h2 className="text-success">{stats.completedOrders}</h2>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-white">
              <Card.Title>Recent Products</Card.Title>
            </Card.Header>
            <Card.Body>
              <Table hover size="sm">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentProducts.map((product) => (
                    <tr key={product._id}>
                      <td>{product.name}</td>
                      <td>{product.category}</td>
                      <td>${product.price}</td>
                      <td>{getStatusBadge(product.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              <div className="text-center">
                <Button as={Link} to="/products" variant="outline-primary" size="sm">
                  View All Products
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-white">
              <Card.Title>Recent Orders</Card.Title>
            </Card.Header>
            <Card.Body>
              <Table hover size="sm">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Product</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td>#{order._id.slice(-6)}</td>
                      <td>{order.product?.name}</td>
                      <td>${order.totalPrice}</td>
                      <td>{getStatusBadge(order.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              <div className="text-center">
                <Button as={Link} to="/orders" variant="outline-primary" size="sm">
                  View All Orders
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {isAdmin && (
        <Card className="border-0 shadow-sm">
          <Card.Header className="bg-white">
            <Card.Title>Quick Actions</Card.Title>
          </Card.Header>
          <Card.Body>
            <Row className="g-2">
              <Col>
                <Button as={Link} to="/products" variant="primary" className="w-100">
                  Manage Products
                </Button>
              </Col>
              <Col>
                <Button as={Link} to="/orders" variant="success" className="w-100">
                  Manage Orders
                </Button>
              </Col>
              <Col>
                <Button variant="info" className="w-100">
                  View Reports
                </Button>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}
    </div>
  );
};

export default Dashboard;