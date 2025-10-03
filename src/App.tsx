import { useState, useEffect, useMemo, useRef } from 'react'
import { Trash, ArrowClockwise, GithubLogo, Warning, Eye, EyeSlash, Key, MagnifyingGlass, X, CaretUp, CaretDown, GitFork, ArrowsDownUp, ShieldWarning, Download } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import { useKV } from '@github/spark/hooks'

interface Repository {
  id: number
  name: string
  description: string | null
  private: boolean
  updated_at: string | null
  created_at: string | null
  html_url: string
  fork: boolean
  size: number
}

function App() {
  const [repos, setRepos] = useState<Repository[]>([])
  const [selectedRepos, setSelectedRepos] = useState<Set<number>>(new Set())
  const [loading, setLoading] = useState(false)
  const [loadingProgress, setLoadingProgress] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [user, setUser] = useState<any>(null)
  const [githubToken, setGithubToken, deleteGithubToken] = useKV('github-token', '')
  const [showToken, setShowToken] = useState(false)
  const [tokenInput, setTokenInput] = useState('')
  const [searchFilter, setSearchFilter] = useState('')
  const [isRegexMode, setIsRegexMode] = useState(false)
  const [sortConfig, setSortConfig] = useState<{key: string, direction: 'asc' | 'desc'} | null>(null)
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({
    select: 60,
    repository: 300,
    description: 250,
    visibility: 120,
    size: 100,
    updated: 140
  })
  const [isResizing, setIsResizing] = useState<string | null>(null)
  const tableRef = useRef<HTMLTableElement>(null)

  // Filter and sort repositories
  const filteredAndSortedRepos = useMemo(() => {
    let filtered = repos
    
    // Apply search filter
    if (searchFilter.trim()) {
      try {
        if (isRegexMode) {
          const regex = new RegExp(searchFilter, 'i')
          filtered = repos.filter(repo => regex.test(repo.name))
        } else {
          const lowerSearch = searchFilter.toLowerCase()
          filtered = repos.filter(repo => 
            repo.name.toLowerCase().includes(lowerSearch)
          )
        }
      } catch (error) {
        // If regex is invalid, fall back to partial string matching
        const lowerSearch = searchFilter.toLowerCase()
        filtered = repos.filter(repo => 
          repo.name.toLowerCase().includes(lowerSearch)
        )
      }
    }

    // Apply sorting
    if (sortConfig !== null) {
      filtered = [...filtered].sort((a, b) => {
        let aValue: any = a[sortConfig.key as keyof Repository]
        let bValue: any = b[sortConfig.key as keyof Repository]

        // Handle different data types
        if (sortConfig.key === 'updated_at') {
          aValue = a.updated_at ? new Date(a.updated_at).getTime() : 0
          bValue = b.updated_at ? new Date(b.updated_at).getTime() : 0
        } else if (sortConfig.key === 'private' || sortConfig.key === 'fork') {
          aValue = a[sortConfig.key as keyof Repository] ? 1 : 0
          bValue = b[sortConfig.key as keyof Repository] ? 1 : 0
        } else if (typeof aValue === 'string') {
          aValue = aValue?.toLowerCase() || ''
          bValue = bValue?.toLowerCase() || ''
        }

        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1
        }
        return 0
      })
    }

    return filtered
  }, [repos, searchFilter, isRegexMode, sortConfig])

  const fetchRepositories = async () => {
    if (!githubToken) {
      setError('GitHub personal access token is required')
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      // First, get user information
      const userResponse = await fetch('https://api.github.com/user', {
        headers: {
          'Accept': 'application/vnd.github+json',
          'Authorization': `Bearer ${githubToken}`,
          'X-GitHub-Api-Version': '2022-11-28',
          'User-Agent': 'GitHub-Repository-Manager'
        }
      })
      
      if (!userResponse.ok) {
        if (userResponse.status === 401) {
          throw new Error('INVALID_TOKEN')
        }
        throw new Error(`GitHub API error: ${userResponse.status} ${userResponse.statusText}`)
      }
      
      const userData = await userResponse.json()
      setUser(userData)
      
      // Fetch all repositories using pagination
      const allRepos: Repository[] = []
      let page = 1
      const perPage = 100
      
      while (true) {
        setLoadingProgress(`Fetching page ${page}...`)
        
        const response = await fetch(
          `https://api.github.com/user/repos?per_page=${perPage}&page=${page}&sort=updated&type=owner`,
          {
            headers: {
              'Accept': 'application/vnd.github+json',
              'Authorization': `Bearer ${githubToken}`,
              'X-GitHub-Api-Version': '2022-11-28',
              'User-Agent': 'GitHub-Repository-Manager'
            }
          }
        )
        
        if (!response.ok) {
          if (response.status === 401) {
            throw new Error('INVALID_TOKEN')
          }
          throw new Error(`GitHub API error: ${response.status} ${response.statusText}`)
        }
        
        const data = await response.json()
        allRepos.push(...data)
        
        setLoadingProgress(`Found ${allRepos.length} repositories...`)
        
        // If we got fewer repositories than requested, we've reached the end
        if (data.length < perPage) {
          break
        }
        
        page++
      }
      
      setRepos(allRepos)
      toast.success(`Loaded ${allRepos.length} repositories`)
    } catch (err) {
      if (err instanceof Error) {
        if (err.message === 'INVALID_TOKEN') {
          // Clear the invalid token and show setup screen
          deleteGithubToken()
          setUser(null)
          setRepos([])
          setError('Invalid or expired GitHub token. Please enter a new token.')
        } else {
          setError(err.message)
        }
      } else {
        setError('Failed to fetch repositories')
      }
    } finally {
      setLoading(false)
      setLoadingProgress('')
    }
  }

  useEffect(() => {
    if (githubToken) {
      fetchRepositories()
    } else {
      // Clear any existing data if token is removed
      setUser(null)
      setRepos([])
      setSelectedRepos(new Set())
      setError(null)
    }
  }, [githubToken])

  const handleSelectAll = (checked: boolean) => {
    // Function removed - select all functionality disabled for safety
  }

  const handleSelectRepo = (repoId: number, checked: boolean) => {
    const newSelected = new Set(selectedRepos)
    if (checked) {
      newSelected.add(repoId)
    } else {
      newSelected.delete(repoId)
    }
    setSelectedRepos(newSelected)
  }

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc'
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc'
    }
    setSortConfig({ key, direction })
  }

  const getSortIcon = (columnKey: string) => {
    if (sortConfig?.key !== columnKey) {
      return <ArrowsDownUp className="w-3 h-3 ml-1 opacity-50" />
    }
    return sortConfig.direction === 'asc' ? 
      <CaretUp className="w-3 h-3 ml-1" /> : 
      <CaretDown className="w-3 h-3 ml-1" />
  }

  const deleteRepositories = async () => {
    if (selectedRepos.size === 0 || !githubToken || !user) return
    
    setDeleting(true)
    const selectedReposList = repos.filter(repo => selectedRepos.has(repo.id))
    let successCount = 0
    let errorCount = 0
    
    try {
      for (const repo of selectedReposList) {
        try {
          if (repo.fork) {
            // For forked repositories, delete directly without renaming
            const deleteResponse = await fetch(`https://api.github.com/repos/${user.login}/${repo.name}`, {
              method: 'DELETE',
              headers: {
                'Accept': 'application/vnd.github+json',
                'Authorization': `Bearer ${githubToken}`,
                'X-GitHub-Api-Version': '2022-11-28',
                'User-Agent': 'GitHub-Repository-Manager'
              }
            })
            
            if (!deleteResponse.ok) {
              throw new Error(`Failed to delete: ${deleteResponse.status} ${deleteResponse.statusText}`)
            }
          } else {
            // For non-forked repositories, rename first then delete
            const renameResponse = await fetch(`https://api.github.com/repos/${user.login}/${repo.name}`, {
              method: 'PATCH',
              headers: {
                'Accept': 'application/vnd.github+json',
                'Authorization': `Bearer ${githubToken}`,
                'X-GitHub-Api-Version': '2022-11-28',
                'Content-Type': 'application/json',
                'User-Agent': 'GitHub-Repository-Manager'
              },
              body: JSON.stringify({
                name: `${repo.name}-rm`
              })
            })
            
            if (!renameResponse.ok) {
              throw new Error(`Failed to rename: ${renameResponse.status} ${renameResponse.statusText}`)
            }
            
            // Brief pause before deletion
            await new Promise(resolve => setTimeout(resolve, 500))
            
            // Then delete the repository
            const deleteResponse = await fetch(`https://api.github.com/repos/${user.login}/${repo.name}-rm`, {
              method: 'DELETE',
              headers: {
                'Accept': 'application/vnd.github+json',
                'Authorization': `Bearer ${githubToken}`,
                'X-GitHub-Api-Version': '2022-11-28',
                'User-Agent': 'GitHub-Repository-Manager'
              }
            })
            
            if (!deleteResponse.ok) {
              throw new Error(`Failed to delete: ${deleteResponse.status} ${deleteResponse.statusText}`)
            }
          }
          
          successCount++
          toast.success(`Deleted ${repo.name}`)
        } catch (err) {
          errorCount++
          const errorMessage = err instanceof Error ? err.message : 'Unknown error'
          toast.error(`Failed to delete ${repo.name}: ${errorMessage}`)
        }
      }
      
      if (successCount > 0) {
        toast.success(`Successfully deleted ${successCount} repositor${successCount === 1 ? 'y' : 'ies'}`)
        setSelectedRepos(new Set())
        fetchRepositories() // Refresh the list
      }
      
      if (errorCount > 0) {
        toast.error(`Failed to delete ${errorCount} repositor${errorCount === 1 ? 'y' : 'ies'}`)
      }
    } finally {
      setDeleting(false)
    }
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatSize = (sizeInKB: number) => {
    if (sizeInKB === 0) return '0 B'
    if (sizeInKB < 1024) return `${sizeInKB} KB`
    const sizeInMB = sizeInKB / 1024
    if (sizeInMB < 1024) return `${sizeInMB.toFixed(1)} MB`
    const sizeInGB = sizeInMB / 1024
    return `${sizeInGB.toFixed(2)} GB`
  }

  const exportRepositories = () => {
    const csvContent = [
      ['Name', 'Description', 'Visibility', 'Fork', 'Created', 'Last Updated', 'Size', 'URL'].join(','),
      ...filteredAndSortedRepos.map(repo => [
        `"${repo.name}"`,
        `"${repo.description || ''}"`,
        repo.private ? 'Private' : 'Public',
        repo.fork ? 'Yes' : 'No',
        formatDate(repo.created_at),
        formatDate(repo.updated_at),
        formatSize(repo.size),
        `"${repo.html_url}"`
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `github-repositories-${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    toast.success(`Exported ${filteredAndSortedRepos.length} repositories to CSV`)
  }

  const saveToken = () => {
    if (!tokenInput.trim()) {
      toast.error('Please enter a valid GitHub token')
      return
    }
    setGithubToken(tokenInput.trim())
    setTokenInput('')
    toast.success('GitHub token saved successfully')
  }

  const clearToken = () => {
    deleteGithubToken()
    setUser(null)
    setRepos([])
    setSelectedRepos(new Set())
    setError(null)
    toast.success('GitHub token cleared')
  }

  const handleMouseDown = (e: React.MouseEvent, column: string) => {
    e.preventDefault()
    setIsResizing(column)
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  const handleMouseMove = (e: MouseEvent) => {
    if (!isResizing || !tableRef.current) return
    
    const tableRect = tableRef.current.getBoundingClientRect()
    const columnIndex = Object.keys(columnWidths).indexOf(isResizing)
    
    if (columnIndex === -1) return
    
    const columns = tableRef.current.querySelectorAll('th')
    let totalPreviousWidths = 0
    
    for (let i = 0; i < columnIndex; i++) {
      totalPreviousWidths += Object.values(columnWidths)[i]
    }
    
    const newWidth = Math.max(60, e.clientX - tableRect.left - totalPreviousWidths)
    
    setColumnWidths(prev => ({
      ...prev,
      [isResizing]: newWidth
    }))
  }

  const handleMouseUp = () => {
    setIsResizing(null)
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
  }

  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [])

  // If no token is configured, show the token setup screen
  if (!githubToken) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-8">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center mb-4">
              <GithubLogo className="h-12 w-12 text-primary" />
            </div>
            <CardTitle className="text-2xl">GitHub Authentication</CardTitle>
            <p className="text-muted-foreground">
              Enter your GitHub personal access token to manage repositories
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="github-token">Personal Access Token</Label>
              <div className="relative">
                <Input
                  id="github-token"
                  type={showToken ? "text" : "password"}
                  placeholder="ghp_xxxxxxxxxxxxxxxxxxxx or github_pat_..."
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  className="pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowToken(!showToken)}
                >
                  {showToken ? (
                    <EyeSlash className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Create a token at{" "}
                <a 
                  href="https://github.com/settings/tokens" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  github.com/settings/tokens
                </a>{" "}
                with 'repo' and 'delete_repo' scopes. Use a fine-grained or classic token with full repository access.
              </p>
            </div>
            <Button onClick={saveToken} className="w-full" disabled={!tokenInput.trim()}>
              <Key className="mr-2 h-4 w-4" />
              Save Token
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-4xl mx-auto">
          <Alert className="border-destructive">
            <Warning className="h-4 w-4" />
            <AlertDescription>
              <strong>Error:</strong> {error}
            </AlertDescription>
          </Alert>
          <div className="flex gap-2 mt-4">
            {error.includes('Invalid or expired GitHub token') ? (
              <Button onClick={() => setError(null)} variant="outline">
                <Key className="mr-2 h-4 w-4" />
                Enter New Token
              </Button>
            ) : (
              <>
                <Button onClick={fetchRepositories}>
                  <ArrowClockwise className="mr-2 h-4 w-4" />
                  Try Again
                </Button>
                <Button onClick={clearToken} variant="outline">
                  <Key className="mr-2 h-4 w-4" />
                  Update Token
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GithubLogo className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-2xl font-bold text-foreground">Repository Manager</h1>
              {user && <p className="text-muted-foreground">Managing repositories for {user.login}</p>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={fetchRepositories} variant="outline" disabled={loading}>
              <ArrowClockwise className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              {loading ? loadingProgress || 'Loading...' : 'Refresh'}
            </Button>
            <Button onClick={clearToken} variant="ghost" size="sm">
              <Key className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Warning Banner */}
        <Alert className="border-destructive bg-red-50 border-red-200">
          <Warning className="h-4 w-4 text-destructive" />
          <AlertDescription className="text-destructive font-medium">
            <strong>Danger Zone: This app enables quick deletion of repositories!</strong> Repositories are permanently deleted after a single confirmation. Use with extreme caution!
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Repositories ({filteredAndSortedRepos.length}{filteredAndSortedRepos.length !== repos.length ? ` of ${repos.length}` : ''})</span>
              <div className="flex items-center gap-2">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button 
                      variant="destructive" 
                      size="sm"
                      disabled={selectedRepos.size === 0 || deleting}
                    >
                      <Trash className="mr-2 h-4 w-4" />
                      Delete {selectedRepos.size > 0 ? `${selectedRepos.size} ` : ''}repositor{selectedRepos.size === 1 ? 'y' : 'ies'}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle className="flex items-center gap-2">
                        <Warning className="h-5 w-5 text-destructive" />
                        Confirm Repository Deletion
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        You are about to delete {selectedRepos.size} repositor{selectedRepos.size === 1 ? 'y' : 'ies'}. 
                        Non-forked repositories will be renamed with a "-rm" suffix then deleted. 
                        Forked repositories will be deleted directly. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={deleteRepositories} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Delete Repositories
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <Button onClick={exportRepositories} variant="outline" size="sm">
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
              </div>
            </CardTitle>
            
            {/* Search Filter */}
            <div className="flex gap-4 items-center">
              <div className="relative flex-1 max-w-sm">
                <MagnifyingGlass className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={isRegexMode ? "Enter regex pattern..." : "Search repositories..."}
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="pl-10 pr-10"
                />
                {searchFilter && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setSearchFilter('')}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              
              <div className="flex items-center gap-3">
                <Label 
                  htmlFor="regex-toggle" 
                  className={`text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    !isRegexMode ? 'text-primary font-semibold' : 'text-muted-foreground'
                  }`}
                >
                  Text
                </Label>
                <Switch
                  id="regex-toggle"
                  checked={isRegexMode}
                  onCheckedChange={setIsRegexMode}
                />
                <Label 
                  htmlFor="regex-toggle" 
                  className={`text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    isRegexMode ? 'text-primary font-semibold' : 'text-muted-foreground'
                  }`}
                >
                  RegEx
                </Label>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {loadingProgress && (
                  <div className="text-center text-sm text-muted-foreground mb-4">
                    {loadingProgress}
                  </div>
                )}
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center space-x-4">
                    <Skeleton className="h-4 w-4" />
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                ))}
              </div>
            ) : filteredAndSortedRepos.length === 0 ? (
              searchFilter ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MagnifyingGlass className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No repositories match "{searchFilter}"</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-2"
                    onClick={() => setSearchFilter('')}
                  >
                    Clear search
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <GithubLogo className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No repositories found</p>
                </div>
              )
            ) : (
              <TooltipProvider>
                <div className="overflow-x-auto">
                  <Table ref={tableRef} className="table-fixed" style={{ width: Object.values(columnWidths).reduce((a, b) => a + b, 0) + 'px' }}>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="relative" style={{ width: columnWidths.select + 'px' }}>
                          {/* Select all checkbox removed for safety */}
                          <div 
                            className="absolute right-0 top-0 w-1 h-full cursor-col-resize hover:bg-border bg-transparent"
                            onMouseDown={(e) => handleMouseDown(e, 'select')}
                          />
                        </TableHead>
                        <TableHead className="relative" style={{ width: columnWidths.repository + 'px' }}>
                          <Button
                            variant="ghost"
                            className="h-auto p-0 font-semibold hover:bg-muted/50 cursor-pointer flex items-center"
                            onClick={() => handleSort('name')}
                          >
                            Repository
                            {getSortIcon('name')}
                          </Button>
                          <div 
                            className="absolute right-0 top-0 w-1 h-full cursor-col-resize hover:bg-border bg-transparent"
                            onMouseDown={(e) => handleMouseDown(e, 'repository')}
                          />
                        </TableHead>
                        <TableHead className="relative" style={{ width: columnWidths.description + 'px' }}>
                          <Button
                            variant="ghost"
                            className="h-auto p-0 font-semibold hover:bg-muted/50 cursor-pointer flex items-center"
                            onClick={() => handleSort('description')}
                          >
                            Description
                            {getSortIcon('description')}
                          </Button>
                          <div 
                            className="absolute right-0 top-0 w-1 h-full cursor-col-resize hover:bg-border bg-transparent"
                            onMouseDown={(e) => handleMouseDown(e, 'description')}
                          />
                        </TableHead>
                        <TableHead className="relative" style={{ width: columnWidths.visibility + 'px' }}>
                          <Button
                            variant="ghost"
                            className="h-auto p-0 font-semibold hover:bg-muted/50 cursor-pointer flex items-center"
                            onClick={() => handleSort('private')}
                          >
                            Visibility
                            {getSortIcon('private')}
                          </Button>
                          <div 
                            className="absolute right-0 top-0 w-1 h-full cursor-col-resize hover:bg-border bg-transparent"
                            onMouseDown={(e) => handleMouseDown(e, 'visibility')}
                          />
                        </TableHead>
                        <TableHead className="relative" style={{ width: columnWidths.size + 'px' }}>
                          <Button
                            variant="ghost"
                            className="h-auto p-0 font-semibold hover:bg-muted/50 cursor-pointer flex items-center"
                            onClick={() => handleSort('size')}
                          >
                            Size
                            {getSortIcon('size')}
                          </Button>
                          <div 
                            className="absolute right-0 top-0 w-1 h-full cursor-col-resize hover:bg-border bg-transparent"
                            onMouseDown={(e) => handleMouseDown(e, 'size')}
                          />
                        </TableHead>
                        <TableHead className="relative" style={{ width: columnWidths.updated + 'px' }}>
                          <Button
                            variant="ghost"
                            className="h-auto p-0 font-semibold hover:bg-muted/50 cursor-pointer flex items-center"
                            onClick={() => handleSort('updated_at')}
                          >
                            Last Updated
                            {getSortIcon('updated_at')}
                          </Button>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredAndSortedRepos.map((repo) => (
                        <TableRow 
                          key={repo.id}
                          className={selectedRepos.has(repo.id) ? 'bg-muted/50' : ''}
                        >
                          <TableCell className="whitespace-nowrap overflow-hidden text-ellipsis" style={{ width: columnWidths.select + 'px' }}>
                            <Checkbox
                              checked={selectedRepos.has(repo.id)}
                              onCheckedChange={(checked) => handleSelectRepo(repo.id, checked as boolean)}
                              aria-label={`Select ${repo.name}`}
                            />
                          </TableCell>
                          <TableCell className="font-mono font-medium whitespace-nowrap overflow-hidden text-ellipsis" style={{ width: columnWidths.repository + 'px' }}>
                            <div className="flex items-center gap-2">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <a 
                                    href={repo.html_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-primary hover:underline truncate"
                                  >
                                    {repo.name}
                                  </a>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <div className="text-sm">
                                    <div><strong>Created:</strong> {formatDate(repo.created_at)}</div>
                                  </div>
                                </TooltipContent>
                              </Tooltip>
                              {repo.fork && (
                                <Badge 
                                  variant="outline"
                                  className="bg-yellow-100 border-yellow-300 text-yellow-700 hover:bg-yellow-200 text-xs px-1 py-0 flex-shrink-0"
                                >
                                  <GitFork className="h-3 w-3 mr-1" />
                                  Fork
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="whitespace-nowrap overflow-hidden text-ellipsis" style={{ width: columnWidths.description + 'px' }}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="truncate cursor-help">
                                  {repo.description || <span className="text-muted-foreground italic">No description</span>}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent className="max-w-md">
                                <p className="whitespace-pre-wrap break-words">
                                  {repo.description || 'No description provided'}
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          </TableCell>
                          <TableCell className="whitespace-nowrap overflow-hidden text-ellipsis" style={{ width: columnWidths.visibility + 'px' }}>
                            <Badge 
                              variant="outline"
                              className={repo.private 
                                ? 'bg-red-100 border-red-300 text-red-700 hover:bg-red-200' 
                                : 'bg-green-100 border-green-300 text-green-700 hover:bg-green-200'
                              }
                            >
                              {repo.private ? 'Private' : 'Public'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground whitespace-nowrap overflow-hidden text-ellipsis" style={{ width: columnWidths.size + 'px' }}>
                            {formatSize(repo.size)}
                          </TableCell>
                          <TableCell className="text-muted-foreground whitespace-nowrap overflow-hidden text-ellipsis" style={{ width: columnWidths.updated + 'px' }}>
                            {formatDate(repo.updated_at)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </TooltipProvider>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default App