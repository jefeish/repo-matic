import { useState, useEffect } from 'react'
import { Trash, ArrowClockwise, GithubLogo, Warning } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'

interface Repository {
  id: number
  name: string
  description: string | null
  private: boolean
  updated_at: string
  html_url: string
}

function App() {
  const [repos, setRepos] = useState<Repository[]>([])
  const [selectedRepos, setSelectedRepos] = useState<Set<number>>(new Set())
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [user, setUser] = useState<any>(null)

  const fetchRepositories = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const userData = await window.spark.user()
      setUser(userData)
      
      const response = await fetch(`https://api.github.com/user/repos?per_page=100&sort=updated`, {
        headers: {
          'Accept': 'application/vnd.github.v3+json',
        }
      })
      
      if (!response.ok) {
        throw new Error(`GitHub API error: ${response.status}`)
      }
      
      const data = await response.json()
      setRepos(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch repositories')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRepositories()
  }, [])

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRepos(new Set(repos.map(repo => repo.id)))
    } else {
      setSelectedRepos(new Set())
    }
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

  const deleteRepositories = async () => {
    if (selectedRepos.size === 0) return
    
    setDeleting(true)
    const selectedReposList = repos.filter(repo => selectedRepos.has(repo.id))
    let successCount = 0
    let errorCount = 0
    
    try {
      for (const repo of selectedReposList) {
        try {
          // First, rename the repository to add -rm suffix
          const renameResponse = await fetch(`https://api.github.com/repos/${user.login}/${repo.name}`, {
            method: 'PATCH',
            headers: {
              'Accept': 'application/vnd.github.v3+json',
            },
            body: JSON.stringify({
              name: `${repo.name}-rm`
            })
          })
          
          if (!renameResponse.ok) {
            throw new Error(`Failed to rename ${repo.name}`)
          }
          
          // Brief pause before deletion
          await new Promise(resolve => setTimeout(resolve, 500))
          
          // Then delete the repository
          const deleteResponse = await fetch(`https://api.github.com/repos/${user.login}/${repo.name}-rm`, {
            method: 'DELETE',
            headers: {
              'Accept': 'application/vnd.github.v3+json',
            }
          })
          
          if (!deleteResponse.ok) {
            throw new Error(`Failed to delete ${repo.name}-rm`)
          }
          
          successCount++
          toast.success(`Deleted ${repo.name}`)
        } catch (err) {
          errorCount++
          toast.error(`Failed to delete ${repo.name}: ${err instanceof Error ? err.message : 'Unknown error'}`)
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-4xl mx-auto">
          <Alert className="border-destructive">
            <Warning className="h-4 w-4" />
            <AlertDescription>
              {error}
            </AlertDescription>
          </Alert>
          <Button onClick={fetchRepositories} className="mt-4">
            <ArrowClockwise className="mr-2 h-4 w-4" />
            Try Again
          </Button>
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
          <Button onClick={fetchRepositories} variant="outline" disabled={loading}>
            <ArrowClockwise className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Repositories ({repos.length})</span>
              {selectedRepos.size > 0 && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" disabled={deleting}>
                      <Trash className="mr-2 h-4 w-4" />
                      Delete {selectedRepos.size} repositor{selectedRepos.size === 1 ? 'y' : 'ies'}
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
                        This action will first rename each repository with a "-rm" suffix, then permanently delete it. 
                        This action cannot be undone.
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
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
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
            ) : repos.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <GithubLogo className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No repositories found</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={selectedRepos.size === repos.length}
                        onCheckedChange={handleSelectAll}
                        aria-label="Select all repositories"
                      />
                    </TableHead>
                    <TableHead>Repository</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Visibility</TableHead>
                    <TableHead>Last Updated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {repos.map((repo) => (
                    <TableRow 
                      key={repo.id}
                      className={selectedRepos.has(repo.id) ? 'bg-muted/50' : ''}
                    >
                      <TableCell>
                        <Checkbox
                          checked={selectedRepos.has(repo.id)}
                          onCheckedChange={(checked) => handleSelectRepo(repo.id, checked as boolean)}
                          aria-label={`Select ${repo.name}`}
                        />
                      </TableCell>
                      <TableCell className="font-mono font-medium">
                        <a 
                          href={repo.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline"
                        >
                          {repo.name}
                        </a>
                      </TableCell>
                      <TableCell className="max-w-md truncate">
                        {repo.description || <span className="text-muted-foreground italic">No description</span>}
                      </TableCell>
                      <TableCell>
                        <Badge variant={repo.private ? 'secondary' : 'outline'}>
                          {repo.private ? 'Private' : 'Public'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(repo.updated_at)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default App