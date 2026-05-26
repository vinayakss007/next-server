import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAdmin } from '@/lib/admin';

export async function GET(req: NextRequest) {
  const error = requireAdmin(req);
  if (error) return error;

  try {
    // Overall stats
    const totalCategories = (db.prepare('SELECT COUNT(*) as count FROM categories WHERE is_active = 1').get() as any).count;
    const totalServices = (db.prepare('SELECT COUNT(*) as count FROM services WHERE is_active = 1').get() as any).count;
    const totalSuppliers = (db.prepare('SELECT COUNT(*) as count FROM suppliers WHERE is_active = 1').get() as any).count;
    const totalInquiries = (db.prepare('SELECT COUNT(*) as count FROM inquiries').get() as any).count;

    // Inquiry pipeline
    const inquiryPipeline = db.prepare(
      `SELECT status, COUNT(*) as count FROM inquiries GROUP BY status ORDER BY 
       CASE status 
         WHEN 'new' THEN 1 
         WHEN 'contacted' THEN 2 
         WHEN 'quoted' THEN 3 
         WHEN 'accepted' THEN 4 
         WHEN 'completed' THEN 5 
         WHEN 'rejected' THEN 6 
       END`
    ).all();

    // Revenue
    const totalRevenue = (db.prepare("SELECT COALESCE(SUM(profit), 0) as total FROM inquiries WHERE status = 'completed'").get() as any).total;
    const totalQuoted = (db.prepare("SELECT COALESCE(SUM(quoted_price), 0) as total FROM inquiries WHERE status IN ('quoted', 'accepted', 'completed')").get() as any).total;
    const pendingRevenue = (db.prepare("SELECT COALESCE(SUM(profit), 0) as total FROM inquiries WHERE status = 'accepted'").get() as any).total;

    // Monthly revenue (last 6 months)
    const monthlyRevenue = db.prepare(
      `SELECT strftime('%Y-%m', updated_at) as month, 
              COALESCE(SUM(profit), 0) as revenue,
              COUNT(*) as deals
       FROM inquiries 
       WHERE status = 'completed' AND updated_at >= datetime('now', '-6 months')
       GROUP BY month ORDER BY month`
    ).all();

    // Top services by inquiry count
    const topServices = db.prepare(
      `SELECT s.name, COUNT(i.id) as inquiry_count, 
              COALESCE(SUM(CASE WHEN i.status = 'completed' THEN i.profit ELSE 0 END), 0) as revenue
       FROM services s 
       LEFT JOIN inquiries i ON i.service_id = s.id
       GROUP BY s.id 
       HAVING inquiry_count > 0
       ORDER BY inquiry_count DESC LIMIT 10`
    ).all();

    // Top categories by inquiry count
    const topCategories = db.prepare(
      `SELECT c.name, COUNT(i.id) as inquiry_count
       FROM categories c 
       LEFT JOIN inquiries i ON i.category_id = c.id
       GROUP BY c.id 
       HAVING inquiry_count > 0
       ORDER BY inquiry_count DESC LIMIT 7`
    ).all();

    // Supplier performance
    const supplierPerformance = db.prepare(
      `SELECT sup.name, sup.rating, sup.commission_rate,
              COUNT(i.id) as total_jobs,
              COALESCE(SUM(CASE WHEN i.status = 'completed' THEN 1 ELSE 0 END), 0) as completed_jobs,
              COALESCE(SUM(CASE WHEN i.status = 'completed' THEN i.supplier_cost ELSE 0 END), 0) as total_paid
       FROM suppliers sup
       LEFT JOIN inquiries i ON i.supplier_id = sup.id
       GROUP BY sup.id
       ORDER BY total_jobs DESC LIMIT 10`
    ).all();

    // Urgency breakdown
    const urgencyBreakdown = db.prepare(
      `SELECT urgency, COUNT(*) as count FROM inquiries GROUP BY urgency`
    ).all();

    // Conversion rate
    const completedCount = (db.prepare("SELECT COUNT(*) as count FROM inquiries WHERE status = 'completed'").get() as any).count;
    const conversionRate = totalInquiries > 0 ? ((completedCount / totalInquiries) * 100).toFixed(1) : '0';

    // Recent activity
    const recentActivity = db.prepare(
      'SELECT * FROM activity_log ORDER BY created_at DESC LIMIT 10'
    ).all();

    // Average deal size
    const avgDealSize = (db.prepare("SELECT COALESCE(AVG(quoted_price), 0) as avg FROM inquiries WHERE status = 'completed' AND quoted_price > 0").get() as any).avg;

    // Average profit margin
    const avgProfitMargin = (db.prepare(
      "SELECT COALESCE(AVG(CASE WHEN quoted_price > 0 THEN (profit * 100.0 / quoted_price) END), 0) as avg FROM inquiries WHERE status = 'completed' AND profit > 0"
    ).get() as any).avg;

    return NextResponse.json({
      overview: {
        total_categories: totalCategories,
        total_services: totalServices,
        total_suppliers: totalSuppliers,
        total_inquiries: totalInquiries,
        total_revenue: totalRevenue,
        total_quoted: totalQuoted,
        pending_revenue: pendingRevenue,
        conversion_rate: conversionRate,
        avg_deal_size: avgDealSize,
        avg_profit_margin: avgProfitMargin,
      },
      inquiry_pipeline: inquiryPipeline,
      monthly_revenue: monthlyRevenue,
      top_services: topServices,
      top_categories: topCategories,
      supplier_performance: supplierPerformance,
      urgency_breakdown: urgencyBreakdown,
      recent_activity: recentActivity,
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
