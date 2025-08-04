from django.db import models
from django.contrib.auth.models import User

class Task(models.Model):
    STATUS_CHOICES = [
        ('Done', 'Done'),
        ('OnGoing', 'OnGoing'),
        ('Too Lazy', 'Too Lazy'),
    ]
    
    name = models.CharField(max_length=200)
    time = models.CharField(max_length=50)  # e.g., "9:30-10:00am"
    date = models.CharField(max_length=20)  # e.g., "12/08/25"
    place = models.CharField(max_length=100)
    assigned = models.CharField(max_length=100)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Done')
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='tasks')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.name} - {self.assigned}"


class UserProfile(models.Model):
    """Extended user profile if needed"""
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.user.username}'s Profile"