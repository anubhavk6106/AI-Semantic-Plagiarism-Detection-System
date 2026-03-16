import { useState, useEffect, useRef, useCallback } from 'react'
import { Users, AlertCircle, Info, RefreshCw, GitBranch, ArrowRight } from 'lucide-react'
import * as d3 from 'd3'
import { getNetworkGraph, getSubmissions, compareStudents } from '../api/api'
import LoadingSpinner from '../components/LoadingSpinner'

export default function NetworkGraph() {
  const svgRef = useRef()
  const [selectedNode, setSelectedNode] = useState(null)
  const [selectedEdge, setSelectedEdge] = useState(null)
  const [threshold, setThreshold] = useState(10)
  const [graphData, setGraphData] = useState({ nodes: [], edges: [] })
  const [loading, setLoading] = useState(true)
  const [comparing, setComparing] = useState(false)
  const [batches, setBatches] = useState([])
  const [selectedBatch, setSelectedBatch] = useState('')
  const [error, setError] = useState(null)

  const fetchGraph = useCallback(async (batchId = '') => {
    try {
      setLoading(true)
      setError(null)
      const data = await getNetworkGraph(batchId || null)
      setGraphData(data)
    } catch (err) {
      setError('Failed to load network data.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    getSubmissions().then(data => {
      const subs = data.submissions || []
      const uniqueBatches = [...new Set(subs.map(s => s.batch_id).filter(Boolean))]
      setBatches(uniqueBatches)
    }).catch(() => {})
    fetchGraph()
  }, [fetchGraph])

  const handleRunComparison = async () => {
    if (!selectedBatch) return
    try {
      setComparing(true)
      setError(null)
      await compareStudents(selectedBatch)
      await fetchGraph(selectedBatch)
    } catch (err) {
      setError('Comparison failed: ' + err.message)
    } finally {
      setComparing(false)
    }
  }

  // D3 rendering
  useEffect(() => {
    if (!svgRef.current) return
    d3.select(svgRef.current).selectAll('*').remove()

    const nodeMap = {}
    graphData.nodes.forEach(n => { nodeMap[n.id] = n })

    const allNodes = graphData.nodes.map(n => ({
      ...n,
      status: n.score > 70 ? 'flagged' : n.score > 40 ? 'review' : 'clean'
    }))

    const allEdges = graphData.edges
      .filter(e => Math.round(e.similarity * 100) >= threshold)
      .map(e => ({
        ...e,
        simPct: Math.round(e.similarity * 100)
      }))

    if (allNodes.length === 0) return

    const width = svgRef.current.clientWidth || 700
    const height = 520

    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height)

    const g = svg.append('g')
    svg.call(d3.zoom().scaleExtent([0.3, 3]).on('zoom', e => g.attr('transform', e.transform)))

    // Arrow markers — one per color
    const defs = svg.append('defs')
    const arrowColors = { high: '#ef4444', mid: '#f59e0b', low: '#94a3b8' }
    Object.entries(arrowColors).forEach(([key, color]) => {
      defs.append('marker')
        .attr('id', `arrow-${key}`)
        .attr('viewBox', '0 0 10 10')
        .attr('refX', 10).attr('refY', 5)
        .attr('markerWidth', 6).attr('markerHeight', 6)
        .attr('orient', 'auto-start-reverse')
        .append('path').attr('d', 'M 0 0 L 10 5 L 0 10 z')
        .attr('fill', color)
    })

    const arrowKey = pct => pct > 70 ? 'high' : pct > 40 ? 'mid' : 'low'
    const edgeColor = pct => pct > 70 ? '#ef4444' : pct > 40 ? '#f59e0b' : '#94a3b8'

    const simulation = d3.forceSimulation(allNodes)
      .force('link', d3.forceLink(allEdges).id(d => d.id).distance(180))
      .force('charge', d3.forceManyBody().strength(-600))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(48))

    // Edges
    const link = g.append('g').selectAll('line').data(allEdges).join('line')
      .attr('stroke', d => edgeColor(d.simPct))
      .attr('stroke-width', d => Math.max(1.5, (d.simPct / 100) * 4))
      .attr('marker-end', d => `url(#arrow-${arrowKey(d.simPct)})`)
      .attr('opacity', 0.8)
      .style('cursor', 'pointer')
      .on('click', (event, d) => {
        event.stopPropagation()
        setSelectedEdge(d)
        setSelectedNode(null)
      })

    // Edge % labels
    const edgeLabel = g.append('g').selectAll('text').data(allEdges).join('text')
      .attr('font-size', 11)
      .attr('font-weight', '600')
      .attr('fill', d => edgeColor(d.simPct))
      .attr('text-anchor', 'middle')
      .attr('pointer-events', 'none')
      .text(d => `${d.simPct}%`)

    const nodeColor = d => d.status === 'flagged' ? '#ef4444' : d.status === 'review' ? '#f59e0b' : '#22c55e'

    // Node circles
    const node = g.append('g').selectAll('circle').data(allNodes).join('circle')
      .attr('r', 24)
      .attr('fill', nodeColor)
      .attr('stroke', '#fff')
      .attr('stroke-width', 3)
      .style('cursor', 'pointer')
      .on('click', (event, d) => { event.stopPropagation(); setSelectedNode(d); setSelectedEdge(null) })
      .call(d3.drag()
        .on('start', (e) => { if (!e.active) simulation.alphaTarget(0.3).restart(); e.subject.fx = e.subject.x; e.subject.fy = e.subject.y })
        .on('drag', (e) => { e.subject.fx = e.x; e.subject.fy = e.y })
        .on('end', (e) => { if (!e.active) simulation.alphaTarget(0); e.subject.fx = null; e.subject.fy = null })
      )

    // Score inside node
    g.append('g').selectAll('text').data(allNodes).join('text')
      .attr('text-anchor', 'middle').attr('dy', '0.35em')
      .attr('font-size', 10).attr('font-weight', 'bold')
      .attr('fill', '#fff').attr('pointer-events', 'none')
      .text(d => `${Math.round(d.score)}%`)

    // Name below node
    const nameLabel = g.append('g').selectAll('text').data(allNodes).join('text')
      .attr('text-anchor', 'middle').attr('dy', 40)
      .attr('font-size', 11).attr('font-weight', '600')
      .attr('fill', '#374151').attr('pointer-events', 'none')
      .text(d => d.name.length > 14 ? d.name.slice(0, 13) + '…' : d.name)

    svg.on('click', () => { setSelectedNode(null); setSelectedEdge(null) })

    simulation.on('tick', () => {
      const r = 24 // node radius
      link
        .attr('x1', d => {
          const dx = d.target.x - d.source.x, dy = d.target.y - d.source.y
          const dist = Math.sqrt(dx * dx + dy * dy) || 1
          return d.source.x + (dx / dist) * r
        })
        .attr('y1', d => {
          const dx = d.target.x - d.source.x, dy = d.target.y - d.source.y
          const dist = Math.sqrt(dx * dx + dy * dy) || 1
          return d.source.y + (dy / dist) * r
        })
        .attr('x2', d => {
          const dx = d.target.x - d.source.x, dy = d.target.y - d.source.y
          const dist = Math.sqrt(dx * dx + dy * dy) || 1
          return d.target.x - (dx / dist) * (r + 2)
        })
        .attr('y2', d => {
          const dx = d.target.x - d.source.x, dy = d.target.y - d.source.y
          const dist = Math.sqrt(dx * dx + dy * dy) || 1
          return d.target.y - (dy / dist) * (r + 2)
        })
      edgeLabel
        .attr('x', d => (d.source.x + d.target.x) / 2)
        .attr('y', d => (d.source.y + d.target.y) / 2 - 8)
      node.attr('cx', d => d.x).attr('cy', d => d.y)
      g.selectAll('text').filter((d, i, nodes) => nodes[i].getAttribute('dy') === '0.35em')
        .attr('x', d => d.x).attr('y', d => d.y)
      nameLabel.attr('x', d => d.x).attr('y', d => d.y)
    })

  }, [threshold, graphData])

  if (loading) return <LoadingSpinner message="Loading network graph..." />

  const flaggedCount = graphData.nodes.filter(n => n.score > 70).length
  const visibleEdges = graphData.edges.filter(e => Math.round(e.similarity * 100) >= threshold)

  // Resolve node name by id
  const nodeName = (id) => {
    const n = graphData.nodes.find(n => n.id === id)
    return n ? n.name : id.slice(0, 8)
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Student Network Graph</h2>
        <button onClick={() => fetchGraph(selectedBatch)}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition text-sm">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-4 flex items-center gap-2">
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {/* Controls */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 mb-5 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Batch:</label>
          <select value={selectedBatch} onChange={e => { setSelectedBatch(e.target.value); fetchGraph(e.target.value) }}
            className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm dark:bg-gray-700 dark:text-gray-100">
            <option value="">All submissions</option>
            {batches.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>

        {selectedBatch && (
          <button onClick={handleRunComparison} disabled={comparing}
            className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm disabled:bg-gray-300">
            <GitBranch size={15} />
            {comparing ? 'Running...' : 'Run Batch Comparison'}
          </button>
        )}

        <div className="flex items-center gap-2 ml-auto">
          <label className="text-sm text-gray-600 dark:text-gray-400">Min similarity:</label>
          <input type="range" min="0" max="100" value={threshold}
            onChange={e => setThreshold(Number(e.target.value))} className="w-28" />
          <span className="text-sm font-semibold w-10">{threshold}%</span>
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
          <span>{graphData.nodes.length} students</span>
          <span>{visibleEdges.length} connections</span>
          {flaggedCount > 0 && <span className="text-red-600 font-medium">{flaggedCount} flagged</span>}
        </div>
      </div>

      {graphData.nodes.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-14 text-center">
          <Users className="mx-auto text-gray-300 mb-4" size={56} />
          <p className="text-gray-600 dark:text-gray-400 font-medium mb-2">No submissions found</p>
          <p className="text-sm text-gray-400 dark:text-gray-500">
            Upload and analyze at least 2 documents. Assign the same Batch ID for cross-student comparison.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          {/* Graph canvas */}
          <div className="lg:col-span-3 bg-white dark:bg-gray-800 rounded-lg shadow p-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-4 flex items-start gap-2 text-sm text-blue-800 dark:text-blue-300">
              <Info size={16} className="flex-shrink-0 mt-0.5" />
              <span>Arrow direction = who copied from whom · % on edge = content copied · Click a node or edge for details · Scroll to zoom · Drag nodes</span>
            </div>
            <svg ref={svgRef} className="w-full rounded border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900" style={{ height: 520 }} />
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Legend */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
              <h4 className="font-semibold mb-3 text-gray-900 dark:text-white text-sm">Legend</h4>
              <div className="space-y-2 text-sm">
                {[['bg-green-500', 'Clean (< 40%)'], ['bg-orange-500', 'Review (40–70%)'], ['bg-red-500', 'Flagged (> 70%)']].map(([cls, label]) => (
                  <div key={label} className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded-full ${cls}`} />
                    <span className="text-gray-600 dark:text-gray-400">{label}</span>
                  </div>
                ))}
                <div className="border-t dark:border-gray-700 pt-2 mt-2 space-y-1 text-xs text-gray-400 dark:text-gray-500">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-0.5 bg-red-400" />
                    <span>High similarity (&gt;70%)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-0.5 bg-orange-400" />
                    <span>Medium (40–70%)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-0.5 bg-gray-400" />
                    <span>Low (&lt;40%)</span>
                  </div>
                  <p className="pt-1">Arrow → points from copier to original</p>
                </div>
              </div>
            </div>

            {/* Edge detail panel */}
            {selectedEdge ? (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                <h4 className="font-semibold mb-3 text-gray-900 dark:text-white text-sm flex items-center gap-2">
                  <ArrowRight size={16} className="text-red-500" /> Copy Details
                </h4>
                <div className="space-y-2 text-sm mb-3">
                  <div className="flex items-center gap-1 flex-wrap">
                    <span className="font-semibold text-red-600">{nodeName(selectedEdge.source?.id ?? selectedEdge.source)}</span>
                    <ArrowRight size={14} className="text-gray-400" />
                    <span className="font-semibold text-blue-600">{nodeName(selectedEdge.target?.id ?? selectedEdge.target)}</span>
                  </div>
                  <p className="text-gray-500 dark:text-gray-400">
                    Copied <span className="font-bold text-gray-900 dark:text-white">{Math.round(selectedEdge.similarity * 100)}%</span> of content
                    {selectedEdge.copied_count > 0 && (
                      <> ({selectedEdge.copied_count} sentence{selectedEdge.copied_count !== 1 ? 's' : ''})</>
                    )}
                  </p>
                </div>

                {selectedEdge.copied_sentences && selectedEdge.copied_sentences.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">Matched Sentences</p>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {selectedEdge.copied_sentences.map((s, i) => (
                        <div key={i} className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded p-2">
                          <p className="text-xs text-red-800 dark:text-red-300 font-medium mb-1">
                            {Math.round(s.score)}% match
                          </p>
                          <p className="text-xs text-gray-700 dark:text-gray-300 italic mb-1">"{s.text}"</p>
                          {s.matched_text && s.matched_text !== s.text && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              ↳ Original: "{s.matched_text.slice(0, 120)}{s.matched_text.length > 120 ? '…' : ''}"
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : selectedNode ? (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                <h4 className="font-semibold mb-3 text-gray-900 dark:text-white flex items-center gap-2 text-sm">
                  <Users size={16} /> Student Details
                </h4>
                <div className="space-y-2 text-sm">
                  {[
                    ['Name', selectedNode.name],
                    ['Score', `${selectedNode.score}%`],
                    ['Status', selectedNode.status],
                    ['Batch', selectedNode.batch_id || '—'],
                    ['Submitted', selectedNode.submitted ? new Date(selectedNode.submitted).toLocaleString() : '—'],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">{k}</span>
                      <span className={`font-medium capitalize ${k === 'Status' && selectedNode.status === 'flagged' ? 'text-red-600' : k === 'Status' && selectedNode.status === 'review' ? 'text-orange-500' : 'text-gray-900 dark:text-gray-100'}`}>{v}</span>
                    </div>
                  ))}
                </div>

                {/* Connections for this node */}
                {(() => {
                  const nodeId = selectedNode.id
                  const outgoing = visibleEdges.filter(e => (e.source?.id ?? e.source) === nodeId)
                  const incoming = visibleEdges.filter(e => (e.target?.id ?? e.target) === nodeId)
                  return (outgoing.length > 0 || incoming.length > 0) ? (
                    <div className="mt-3 border-t dark:border-gray-700 pt-3 space-y-2">
                      {outgoing.map((e, i) => (
                        <div key={i} className="text-xs flex items-center gap-1 text-red-700 dark:text-red-400">
                          <ArrowRight size={12} />
                          Copied {Math.round(e.similarity * 100)}% from <span className="font-semibold ml-1">{nodeName(e.target?.id ?? e.target)}</span>
                        </div>
                      ))}
                      {incoming.map((e, i) => (
                        <div key={i} className="text-xs flex items-center gap-1 text-blue-700 dark:text-blue-400">
                          <ArrowRight size={12} className="rotate-180" />
                          <span className="font-semibold">{nodeName(e.source?.id ?? e.source)}</span> copied {Math.round(e.similarity * 100)}% from this
                        </div>
                      ))}
                    </div>
                  ) : null
                })()}
              </div>
            ) : (
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-center text-sm text-gray-500 dark:text-gray-400">
                Click a node or edge to see details
              </div>
            )}

            {/* Suspicious pairs summary */}
            {visibleEdges.length > 0 && (
              <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="text-orange-500 flex-shrink-0 mt-0.5" size={16} />
                  <div className="w-full">
                    <p className="font-semibold text-orange-900 dark:text-orange-300 text-sm mb-2">
                      {visibleEdges.length} suspicious pair{visibleEdges.length !== 1 ? 's' : ''} ≥ {threshold}%
                    </p>
                    <div className="space-y-1 max-h-40 overflow-y-auto">
                      {visibleEdges
                        .sort((a, b) => b.similarity - a.similarity)
                        .map((e, i) => (
                          <div key={i}
                            className="text-xs text-orange-800 dark:text-orange-300 flex items-center gap-1 cursor-pointer hover:underline"
                            onClick={() => { setSelectedEdge(e); setSelectedNode(null) }}>
                            <span className="font-semibold">{nodeName(e.source?.id ?? e.source)}</span>
                            <ArrowRight size={10} />
                            <span className="font-semibold">{nodeName(e.target?.id ?? e.target)}</span>
                            <span className="ml-auto font-bold">{Math.round(e.similarity * 100)}%</span>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
