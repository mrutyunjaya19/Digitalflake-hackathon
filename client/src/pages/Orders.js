import React, { useState, useEffect } from "react";
import { 
  Row, 
  Col, 
  Card, 
  Button, 
  Form, 
  Table, 
  Badge, 
  Modal,
  Alert,
  Spinner
} from "react-bootstrap";
import { useAuth } from "../App";
import axios from "axios";
import toast from "react-hot-toast";

const Orders = () => {
  const { isAdmin } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    cancelled: 0
  });

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;
      
      const response = await axios.get("/api/orders", { params });
      setOrders(response.data.orders || []);
      
      // Calculate stats
      const ordersData = response.data.orders || [];
      const pending = ordersData.filter(o => o.status === "pending").length;
      const completed = ordersData.filter(o => o.status === "completed").length;
      const cancelled = ordersData.filter(o => o.status === "cancelled").length;
      
      setStats({
        total: response.data.total || 0,
        pending,
        completed,
        cancelled
      });
    } catch (error) {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchProducts();
  }, [statusFilter]);

  const fetchProducts = async () => {
    try {
      const response = await axios.get("/api/products?status=active");
      setProducts(response.data.products || []);
    } catch (error) {
      console.error("Failed to load products");
    }
  };

  const handleCreateOrder = async () => {
    try {
      if (!selectedProduct || quantity < 1) {
        toast.error("Please select a product and quantity");
        return;
      }

      await axios.post("/api/orders", {
        productId: selectedProduct,
        quantity: parseInt(quantity)
      });
      
      toast.success("Order created successfully");
      setShowCreateModal(false);
      setSelectedProduct("");
      setQuantity(1);
      fetchOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create order");
    }
  };

  const handleStatusUpdate = async (orderId, status) => {
    try {
      await axios.put(`/api/orders/${orderId}/status`, { status });
      toast.success("Order status updated");
      fetchOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update order");
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: "warning",
      completed: "success",
      cancelled: "danger"
    };
    
    return (
      <Badge bg={variants[status]} className="px-3 py-2">
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 mb-1">Orders</h1>
          <p className="text-muted mb-0">Manage customer orders</p>
        </div>
        <Button variant="primary" onClick={() => setShowCreateModal(true)}>
          + Create Order
        </Button>
      </div>

      {/* Stats Overview */}
      <Row className="g-3 mb-4">
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm">
            <Card.Body>
              <h2 className="fw-bold mb-1">{stats.total}</h2>
              <p className="text-muted mb-0">Total Orders</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm border-warning">
            <Card.Body>
              <h2 className="fw-bold mb-1 text-warning">{stats.pending}</h2>
              <p className="text-muted mb-0">Pending</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm border-success">
            <Card.Body>
              <h2 className="fw-bold mb-1 text-success">{stats.completed}</h2>
              <p className="text-muted mb-0">Completed</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm border-danger">
            <Card.Body>
              <h2 className="fw-bold mb-1 text-danger">{stats.cancelled}</h2>
              <p className="text-muted mb-0">Cancelled</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Card className="border-0 shadow-sm mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={8}>
              <Form.Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </Form.Select>
            </Col>
            
            <Col md={4}>
              <Button variant="outline-secondary" onClick={() => setStatusFilter("")}>
                Clear Filter
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Orders Table */}
      <Card className="border-0 shadow-sm">
        <Card.Body>
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" role="status">
                <span className="visually-hidden">Loading...</span>
              </Spinner>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-5">
              <h5>No orders found</h5>
              <p className="text-muted">Try changing your filters or create a new order</p>
              <Button variant="primary" onClick={() => setShowCreateModal(true)}>
                + Create Order
              </Button>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    {isAdmin && <th>Customer</th>}
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id}>
                      <td>
                        <strong>#{order._id.slice(-6).toUpperCase()}</strong>
                      </td>
                      {isAdmin && (
                        <td>
                          <div>
                            <div className="fw-medium">{order.user?.name}</div>
                            <small className="text-muted">{order.user?.email}</small>
                          </div>
                        </td>
                      )}
                      <td>
                        <div>
                          <div className="fw-medium">{order.product?.name}</div>
                          <small className="text-muted">{order.product?.category}</small>
                        </div>
                      </td>
                      <td>
                        <Badge bg="secondary" className="fs-6">
                          {order.quantity}
                        </Badge>
                      </td>
                      <td className="fw-bold">${order.totalPrice.toFixed(2)}</td>
                      <td>{getStatusBadge(order.status)}</td>
                      <td>
                        <small>{formatDate(order.orderDate)}</small>
                      </td>
                      <td>
                        {isAdmin && order.status === "pending" && (
                          <div className="d-flex gap-1">
                            <Button
                              size="sm"
                              variant="outline-success"
                              onClick={() => handleStatusUpdate(order._id, "completed")}
                            >
                              Complete
                            </Button>
                            <Button
                              size="sm"
                              variant="outline-danger"
                              onClick={() => handleStatusUpdate(order._id, "cancelled")}
                            >
                              Cancel
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Create Order Modal */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Create New Order</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Select Product</Form.Label>
              <Form.Select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
              >
                <option value="">Choose a product...</option>
                {products.map((product) => (
                  <option key={product._id} value={product._id}>
                    {product.name} - ${product.price.toFixed(2)} (Stock: {product.stock})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Quantity</Form.Label>
              <Form.Control
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              />
              {selectedProduct && (
                <Form.Text className="text-muted">
                  Available stock: {products.find(p => p._id === selectedProduct)?.stock || 0}
                </Form.Text>
              )}
            </Form.Group>

            {selectedProduct && (
              <Alert variant="info">
                <div className="d-flex justify-content-between">
                  <span>Subtotal:</span>
                  <strong>
                    ${((products.find(p => p._id === selectedProduct)?.price || 0) * quantity).toFixed(2)}
                  </strong>
                </div>
              </Alert>
            )}
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCreateOrder}>
            Create Order
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Orders;